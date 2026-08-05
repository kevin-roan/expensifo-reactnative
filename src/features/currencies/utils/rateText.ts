/**
 * Rate ↔ text helpers.
 *
 * A rate means "1 unit of this currency = N units of the main currency". It is
 * displayed with four fraction digits (the precision the reference app uses),
 * and edited as a plain number typed with the user's own separators, so parsing
 * goes back through the shared amount parser.
 */

import { formatAmount, parseAmount, type FormatSettings } from "@/lib/format";

/** Fraction digits a conversion rate is shown with. */
const RATE_DIGITS = 4;

/** "1.2500" — the read-only label shown under a currency. */
export function formatRateLabel(rate: number, settings: FormatSettings): string {
  return formatAmount(rate, settings, { decimalDigits: RATE_DIGITS, grouping: false });
}

/**
 * The same number as editable text: four digits, then trailing zeros trimmed so
 * the field reads "1.25" rather than "1.2500" when the user opens it.
 */
export function toRateInput(rate: number | null | undefined, settings: FormatSettings): string {
  if (rate === null || rate === undefined || !Number.isFinite(rate) || rate <= 0) return "";
  const text = formatRateLabel(rate, settings);
  if (!settings.decimalSeparator || !text.includes(settings.decimalSeparator)) return text;
  const trimmed = text.replace(/0+$/, "");
  return trimmed.endsWith(settings.decimalSeparator)
    ? trimmed.slice(0, -settings.decimalSeparator.length)
    : trimmed;
}

/**
 * Parses typed text into a rate. Anything unparseable or non-positive returns
 * null — callers treat that as "no rate", exactly as the reference does.
 */
export function parseRate(text: string, settings: FormatSettings): number | null {
  const parsed = parseAmount(text, settings);
  if (parsed === null || !Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}
