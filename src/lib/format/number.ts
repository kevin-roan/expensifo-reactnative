/**
 * Plain-number helpers: percentages, progress ratios and rounding.
 *
 * Every division here guards its denominator — the app must never render
 * `NaN%` or an infinite progress bar.
 */

import type { FormatSettings } from "./money";

/**
 * Rounds half away from zero (2.5 → 3, −2.5 → −3), which is what the amount
 * engine and money display both expect; JavaScript's `Math.round` rounds half
 * up and would bias negative values.
 */
export function roundTo(value: number, digits: number): number {
  if (!Number.isFinite(value)) return 0;
  const safeDigits = Number.isFinite(digits) ? Math.min(Math.max(Math.trunc(digits), 0), 20) : 0;
  const factor = Math.pow(10, safeDigits);
  const scaled = value * factor;
  const rounded = scaled < 0 ? -Math.round(-scaled) : Math.round(scaled);
  return rounded / factor;
}

/** Options for {@link formatPercent}. */
export type PercentOptions = {
  /** Fraction digits in the output; defaults to 2. */
  digits?: number;
  /** Supplies the decimal separator; defaults to `"."`. */
  settings?: FormatSettings;
};

/**
 * Formats `value / total` as a percentage with two decimals.
 *
 * Returns an empty string — never `NaN%` — when the denominator is zero or
 * either operand is not finite.
 */
export function formatPercent(value: number, total: number, opts: PercentOptions = {}): string {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total === 0) return "";

  const digits = opts.digits ?? 2;
  const percent = roundTo((value / total) * 100, digits);
  if (!Number.isFinite(percent)) return "";

  const text = percent.toFixed(digits);
  const separator = opts.settings?.decimalSeparator ?? ".";
  return `${separator === "." ? text : text.replace(".", separator)}%`;
}

/**
 * Returns a 0–1 ratio for progress bars, clamped at both ends.
 * A zero (or non-finite) maximum yields 0 rather than a division by zero.
 */
export function clampRatio(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max === 0) return 0;
  const ratio = value / max;
  if (!Number.isFinite(ratio)) return 0;
  return Math.min(Math.max(ratio, 0), 1);
}
