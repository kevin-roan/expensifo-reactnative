import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  applyAutoDecimalShift,
  applyGroupSeparators,
  evaluateExpression,
  formatAmount,
  parseAmount,
  resolveDecimalDigits,
  sanitizeAmountInput,
  type FormatSettings,
} from "@/lib/format";
import { usePreferences, useFormatSettings } from "@/store/preferences";

import { capDecimalDigits, normalizeTypedOperators, trimLeadingZeros } from "../amountRules";

const OPERATORS = "+-*/%";
const AUTO_SOLVE_DELAY = 2000;

export type AmountInput = {
  /** What the field shows: digits, separators and pending operators. */
  text: string;
  /** The magnitude the record will store. The sign comes from the category. */
  value: number;
  /** The decimal key is dead once the operand being typed already has one. */
  decimalUsed: boolean;
  setText: (raw: string) => void;
  pressKey: (char: string) => void;
  backspace: () => void;
  clear: () => void;
  toggleSign: () => void;
  /** Collapses an expression to its result. */
  submit: () => void;
  /** Re-seeds the field once the record being edited has loaded. */
  reset: (value: number | null) => void;
};

const isOperator = (char: string) => char.length === 1 && OPERATORS.includes(char);

const endsWithOperator = (text: string) =>
  text.length > 0 && isOperator(text[text.length - 1]);

const hasOperator = (text: string) =>
  text.length > 1 && [...text.slice(1)].some(isOperator);

/**
 * The whole text transform, in the order the reference's formatters run:
 * normalize friendly glyphs, strip anything that is not a digit, an operator or
 * a separator, trim leading zeros, then EITHER fill the fraction from the right
 * (cash-register entry) OR regroup the integer part and cap the fraction.
 * Returns null when the keystroke would be malformed, meaning "keep what we had".
 */
function runPipeline(
  raw: string,
  settings: FormatSettings,
  autoShift: boolean,
): string | null {
  const sanitized = sanitizeAmountInput(normalizeTypedOperators(raw), settings);
  const trimmed = trimLeadingZeros(sanitized, settings);
  // The reference swaps the group-separator formatter out for the shift: a
  // shifted amount is never regrouped while it is being typed.
  if (autoShift) return applyAutoDecimalShift(trimmed, settings);
  const grouped = applyGroupSeparators(trimmed, settings);
  if (grouped === null) return null;
  return capDecimalDigits(grouped, resolveDecimalDigits(settings), settings);
}

/**
 * The amount field's engine, shared by the in-app keypad and the plain text
 * field so both behave identically.
 *
 * An expression left untouched for two seconds solves itself, exactly as the
 * reference does — the user never has to press equals.
 */
export function useAmountInput(): AmountInput {
  const settings = useFormatSettings();
  const {
    autoDecimalShift: autoShift,
    overwriteDotWithComma,
    overwriteCommaWithDot,
  } = usePreferences();
  const [text, setTextState] = useState("");

  const apply = useCallback(
    (raw: string) => {
      // The separator-swap preferences act on the character as it arrives — a
      // dot typed on a comma locale becomes a comma, and vice versa — so they
      // apply to the keystroke only, never to the text already in the field.
      // Applying them to the whole string re-read the group separators the
      // pipeline itself had inserted as typed decimal points (`1,000` + `0`
      // became `1.0000`), which the decimal cap then rejected: the field froze
      // at four digits and no amount above 9 999 could be entered.
      const swap = (char: string) =>
        overwriteDotWithComma && char === "."
          ? ","
          : overwriteCommaWithDot && char === ","
            ? "."
            : char;
      const typed =
        raw.length === 0 ? raw : raw.slice(0, -1) + swap(raw[raw.length - 1]);

      const next = runPipeline(typed, settings, autoShift);
      if (next !== null) setTextState(next);
    },
    [settings, autoShift, overwriteDotWithComma, overwriteCommaWithDot],
  );

  const solve = useCallback(
    (source: string) => {
      const result = evaluateExpression(source, settings);
      if (result === null) return;
      setTextState(formatAmount(Math.abs(result), settings));
    },
    [settings],
  );

  // Auto-solve: the reference waits two seconds of stillness, then collapses
  // the expression in place.
  const solveRef = useRef(solve);
  // Kept current after the commit, not during render: the timer below only
  // reads it two seconds later, long after the ref has caught up.
  useEffect(() => {
    solveRef.current = solve;
  });
  useEffect(() => {
    if (!hasOperator(text) || endsWithOperator(text)) return;
    const timer = setTimeout(() => solveRef.current(text), AUTO_SOLVE_DELAY);
    return () => clearTimeout(timer);
  }, [text]);

  const pressKey = useCallback(
    (char: string) => {
      // Two operators in a row replace one another rather than stacking.
      const base =
        isOperator(char) && endsWithOperator(text) ? text.slice(0, -1) : text;
      apply(base + char);
    },
    [apply, text],
  );

  const backspace = useCallback(() => {
    if (text.length === 0) return;
    apply(text.slice(0, -1));
  }, [apply, text]);

  const toggleSign = useCallback(() => {
    setTextState((current) =>
      current.startsWith("-") ? current.slice(1) : `-${current}`,
    );
  }, []);

  const reset = useCallback(
    (value: number | null) => {
      setTextState(
        value === null || value === 0 ? "" : formatAmount(Math.abs(value), settings),
      );
    },
    [settings],
  );

  const value = useMemo(() => {
    const parsed = parseAmount(text, settings);
    return parsed === null ? 0 : Math.abs(parsed);
  }, [text, settings]);

  const decimalUsed = useMemo(() => {
    const operand = text.split(new RegExp(`[${OPERATORS.replace("-", "\\-")}]`)).pop();
    return (operand ?? "").includes(settings.decimalSeparator);
  }, [text, settings.decimalSeparator]);

  return {
    text,
    value,
    decimalUsed,
    setText: apply,
    pressKey,
    backspace,
    clear: () => setTextState(""),
    toggleSign,
    submit: () => solve(text),
    reset,
  };
}
