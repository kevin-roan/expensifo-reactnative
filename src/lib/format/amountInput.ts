/**
 * The amount-entry engine.
 *
 * An amount field accepts digits, the configured separators and the operators
 * `+ - * / %`, so a user can type `12,50+3` and get a value. These functions are
 * the text transforms that run as the user types, plus the evaluator that turns
 * the finished text into a number.
 *
 * Every function is pure: text in, text (or number) out.
 */

import type { FormatSettings } from "./money";
import { resolveDecimalDigits } from "./money";
import { roundTo } from "./number";

/** Options accepted by the input transforms. */
export type AmountInputOptions = {
  /** Explicit fraction-digit count, overriding the global preference. */
  decimalDigits?: number;
  /** Currency whose per-currency digit override applies. */
  currencyCode?: string;
};

const OPERATORS = "+-*/%";

function isOperator(char: string): boolean {
  return char.length === 1 && OPERATORS.includes(char);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function splitAll(text: string, separator: string): string[] {
  return separator === "" ? [text] : text.split(separator);
}

function stripSeparator(text: string, separator: string): string {
  return separator === "" ? text : splitAll(text, separator).join("");
}

/**
 * Drops every character that is not a digit, an operator (`+ - * / %`) or one
 * of the configured separators. Run this first on any pasted or typed text.
 */
export function sanitizeAmountInput(text: string, settings: FormatSettings): string {
  const allowed = new RegExp(
    `[0-9+\\-*/%${escapeRegExp(settings.decimalSeparator)}${escapeRegExp(settings.groupSeparator)}]`,
  );
  let out = "";
  for (const char of text) {
    if (allowed.test(char)) out += char;
  }
  return out;
}

/**
 * Cash-register entry: the digits typed fill the fraction from the right, so
 * with two decimals `5` reads `0,05`, `50` reads `0,50` and `5099` reads
 * `50,99`. Applied per operand, so `50+25` becomes `0,50+0,25`.
 *
 * A digit count of zero disables the shift and returns the text unchanged.
 */
export function applyAutoDecimalShift(
  text: string,
  settings: FormatSettings,
  opts: AmountInputOptions = {},
): string {
  const digits = resolveDecimalDigits(settings, opts.decimalDigits, opts.currencyCode);
  if (digits <= 0 || text.length === 0) return text;

  const trimmed = text.replace(/^\s+/, "");
  const globalSign = trimmed.startsWith("-") || trimmed.startsWith("+") ? trimmed[0] : "";
  const body = globalSign ? trimmed.slice(1) : trimmed;

  const tokens = tokenizeOperands(body);

  let out = globalSign;
  for (const token of tokens) {
    out += isOperator(token) ? token : shiftOperand(token, digits, settings);
  }
  return out;
}

/**
 * Splits an expression body into operand and operator tokens, folding a `+`/`-`
 * that follows another operator (or opens the expression) into the operand as
 * its unary sign.
 */
function tokenizeOperands(body: string): string[] {
  const tokens: string[] = [];
  let current = "";

  for (const char of body) {
    if (!isOperator(char)) {
      current += char;
      continue;
    }

    const previous = tokens[tokens.length - 1];
    const previousIsOperator = previous !== undefined && isOperator(previous);
    const unary =
      (char === "-" || char === "+") &&
      current === "" &&
      (tokens.length === 0 || previousIsOperator);

    if (unary) {
      current += char;
      continue;
    }

    if (current !== "") {
      tokens.push(current);
      current = "";
    }
    tokens.push(char);
  }

  if (current !== "") tokens.push(current);
  return tokens;
}

/** Shifts one operand's digits so the last `digits` of them become the fraction. */
function shiftOperand(token: string, digits: number, settings: FormatSettings): string {
  const hasSign = token.startsWith("-") || token.startsWith("+");
  const sign = hasSign ? token[0] : "";
  const body = hasSign ? token.slice(1) : token;

  const onlyDigits = stripSeparator(
    stripSeparator(body, settings.groupSeparator),
    settings.decimalSeparator,
  ).replace(/[^0-9]/g, "");

  if (onlyDigits === "") return sign;

  let left: string;
  let right: string;
  if (onlyDigits.length <= digits) {
    left = "0";
    right = onlyDigits.padStart(digits, "0");
  } else {
    const cut = onlyDigits.length - digits;
    left = onlyDigits.slice(0, cut);
    right = onlyDigits.slice(cut);
  }

  left = left.replace(/^0+(?=\d)/, "");
  if (left === "") left = "0";

  return `${sign}${left}${settings.decimalSeparator}${right}`;
}

/**
 * Re-groups the integer part of every operand in three-digit blocks using the
 * configured group separator.
 *
 * Returns `null` when an operand contains a second decimal separator (e.g.
 * `10.5.5`), signalling the caller to reject the keystroke and keep the
 * previous text — the reference formatter's `return oldValue`.
 */
export function applyGroupSeparators(text: string, settings: FormatSettings): string | null {
  if (text.length === 0) return text;

  const raw = stripSeparator(text, settings.groupSeparator);
  const segments = raw.split(/[+\-*/%]/);
  const operators = raw.match(/[+\-*/%]/g) ?? [];

  const formatted: string[] = [];
  for (const segment of segments) {
    if (segment === "") {
      formatted.push("");
      continue;
    }

    const parts = splitAll(segment, settings.decimalSeparator);
    if (parts.length > 2) return null;

    const intPart = parts[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, `$1${settings.groupSeparator}`);
    formatted.push(
      parts.length > 1 ? `${intPart}${settings.decimalSeparator}${parts[1]}` : intPart,
    );
  }

  let result = "";
  for (let i = 0; i < formatted.length; i++) {
    result += formatted[i];
    if (i < operators.length) result += operators[i];
  }
  return result;
}

/**
 * Evaluates the typed expression and returns its value, or `null` when the text
 * cannot be parsed.
 *
 * Normalisation before evaluation: group separators are stripped, the decimal
 * separator becomes `.`, a leading operator or leading separator gets a `0`
 * prepended, trailing operators are dropped, and empty text evaluates to `0`.
 * `* / %` bind tighter than `+ -`; the result is rounded half away from zero to
 * the resolved fraction-digit count.
 */
export function evaluateExpression(
  text: string,
  settings: FormatSettings,
  opts: AmountInputOptions = {},
): number | null {
  const digits = resolveDecimalDigits(settings, opts.decimalDigits, opts.currencyCode);

  let expression = stripSeparator(text.trim(), settings.groupSeparator);
  if (settings.decimalSeparator !== "" && settings.decimalSeparator !== ".") {
    expression = splitAll(expression, settings.decimalSeparator).join(".");
  }
  expression = expression.replace(/\s+/g, "");

  expression = expression.replace(/[+\-*/%]+$/, "");
  if (expression === "") return 0;

  if (isOperator(expression[0]) && expression[0] !== "-" && expression[0] !== "+") {
    expression = `0${expression}`;
  }
  if (expression.startsWith(".")) expression = `0${expression}`;

  const tokens = tokenizeExpression(expression);
  if (tokens === null) return null;

  const value = evaluateTokens(tokens);
  if (value === null || !Number.isFinite(value)) return null;
  return roundTo(value, digits);
}

type ExpressionToken = { kind: "number"; value: number } | { kind: "operator"; value: string };

/** Lexes a normalised expression, folding unary `+`/`-` into the next number. */
function tokenizeExpression(expression: string): ExpressionToken[] | null {
  const tokens: ExpressionToken[] = [];
  let index = 0;
  let expectOperand = true;

  const isDigit = (char: string) => char >= "0" && char <= "9";

  while (index < expression.length) {
    const char = expression[index];

    if (expectOperand && (char === "+" || char === "-")) {
      let sign = 1;
      while (index < expression.length && (expression[index] === "+" || expression[index] === "-")) {
        if (expression[index] === "-") sign = -sign;
        index++;
      }
      const start = index;
      while (index < expression.length && (isDigit(expression[index]) || expression[index] === ".")) {
        index++;
      }
      if (index === start) return null;
      const parsed = Number(expression.slice(start, index));
      if (!Number.isFinite(parsed)) return null;
      tokens.push({ kind: "number", value: sign * parsed });
      expectOperand = false;
      continue;
    }

    if (isDigit(char) || char === ".") {
      const start = index;
      while (index < expression.length && (isDigit(expression[index]) || expression[index] === ".")) {
        index++;
      }
      const parsed = Number(expression.slice(start, index));
      if (!Number.isFinite(parsed)) return null;
      tokens.push({ kind: "number", value: parsed });
      expectOperand = false;
      continue;
    }

    if (isOperator(char)) {
      if (expectOperand) return null;
      tokens.push({ kind: "operator", value: char });
      expectOperand = true;
      index++;
      continue;
    }

    return null;
  }

  return expectOperand ? null : tokens;
}

function precedenceOf(operator: string): number {
  return operator === "*" || operator === "/" || operator === "%" ? 2 : 1;
}

/** Shunting-yard: converts the token stream to RPN and folds it to one value. */
function evaluateTokens(tokens: ExpressionToken[]): number | null {
  const output: ExpressionToken[] = [];
  const operatorStack: string[] = [];

  for (const token of tokens) {
    if (token.kind === "number") {
      output.push(token);
      continue;
    }
    while (
      operatorStack.length > 0 &&
      precedenceOf(operatorStack[operatorStack.length - 1]) >= precedenceOf(token.value)
    ) {
      output.push({ kind: "operator", value: operatorStack.pop() as string });
    }
    operatorStack.push(token.value);
  }
  while (operatorStack.length > 0) {
    output.push({ kind: "operator", value: operatorStack.pop() as string });
  }

  const stack: number[] = [];
  for (const token of output) {
    if (token.kind === "number") {
      stack.push(token.value);
      continue;
    }
    const right = stack.pop();
    const left = stack.pop();
    if (left === undefined || right === undefined) return null;
    switch (token.value) {
      case "+":
        stack.push(left + right);
        break;
      case "-":
        stack.push(left - right);
        break;
      case "*":
        stack.push(left * right);
        break;
      case "/":
        if (right === 0) return null;
        stack.push(left / right);
        break;
      case "%":
        if (right === 0) return null;
        stack.push(left % right);
        break;
      default:
        return null;
    }
  }

  return stack.length === 1 ? stack[0] : null;
}

/**
 * Lenient parse of a field's text into the number to persist.
 *
 * An expression is evaluated; a plain amount has unknown characters stripped
 * (keeping digits, the separators and a leading minus) before parsing. Returns
 * `null` when nothing numeric remains.
 */
export function parseAmount(
  text: string,
  settings: FormatSettings,
  opts: AmountInputOptions = {},
): number | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;

  const negative = trimmed.startsWith("-");
  const body = negative ? trimmed.slice(1) : trimmed;

  if (/[+\-*/%]/.test(body)) {
    return evaluateExpression(trimmed, settings, opts);
  }

  let cleaned = stripSeparator(body, settings.groupSeparator).replace(
    new RegExp(`[^0-9${escapeRegExp(settings.decimalSeparator)}]`, "g"),
    "",
  );
  if (settings.decimalSeparator !== "" && settings.decimalSeparator !== ".") {
    cleaned = splitAll(cleaned, settings.decimalSeparator).join(".");
  }
  if (cleaned === "" || cleaned === ".") return null;

  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return negative ? -parsed : parsed;
}
