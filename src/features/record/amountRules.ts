import type { FormatSettings } from "@/lib/format";

/**
 * The keystroke rules the reference's remaining input formatters apply, pure
 * text-in / text-out. `useAmountInput` runs them in the reference's order:
 * normalize → sanitize → trim leading zeros → shift OR group + cap decimals.
 */

const EXPRESSION = /[+\-*/%]/;

/** The reference's CalculatorNormalizer: friendly glyphs become operators. */
export function normalizeTypedOperators(text: string): string {
  return text.replace(/[xX×]/g, "*").replace(/÷/g, "/");
}

const splitAll = (text: string, separator: string): string[] =>
  separator === "" ? [text] : text.split(separator);

/**
 * The reference's LeadingZeroIntegerTrimmerFormatter: `005` → `5`, `005,50` →
 * `5,50`, keeping at least one digit. Expressions pass through untouched.
 */
export function trimLeadingZeros(text: string, settings: FormatSettings): string {
  if (text.length === 0) return text;

  const sign = text.startsWith("-") || text.startsWith("+") ? text[0] : "";
  const body = sign === "" ? text : text.slice(1);
  if (EXPRESSION.test(body)) return text;

  const decimalIndex =
    settings.decimalSeparator === "" ? -1 : body.indexOf(settings.decimalSeparator);
  const intPartRaw = decimalIndex >= 0 ? body.slice(0, decimalIndex) : body;
  const fracPart = decimalIndex >= 0 ? body.slice(decimalIndex) : "";

  let intDigits = splitAll(intPartRaw, settings.groupSeparator).join("");
  if (intDigits === "") return text;

  intDigits = intDigits.replace(/^0+(?=\d)/, "");
  if (intDigits === "") intDigits = "0";

  return `${sign}${intDigits}${fracPart}`;
}

/**
 * The reference's MaxDecimalDigitsFormatter: rejects a keystroke that gives any
 * operand more than `digits` fraction digits — and the separator itself when no
 * decimals are allowed. Returns `null` to mean "keep the previous text".
 */
export function capDecimalDigits(
  text: string,
  digits: number,
  settings: FormatSettings,
): string | null {
  if (text.length === 0 || settings.decimalSeparator === "") return text;

  if (digits <= 0 && text.includes(settings.decimalSeparator)) return null;

  for (const segment of text.split(EXPRESSION)) {
    const parts = splitAll(segment, settings.decimalSeparator);
    if (parts.length > 1 && parts[1].length > digits) return null;
  }
  return text;
}
