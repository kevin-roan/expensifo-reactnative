/**
 * Amount formatting.
 *
 * Pure functions: value + settings in, display string out. No persistence,
 * no React, no side effects.
 *
 * Amounts are plain numbers: the app carries no currency, so a formatted
 * amount is the digits with the user's decimal and group separators and
 * nothing else.
 *
 * Number formatting goes through `src/lib/intl`, never `Intl.formatToParts` —
 * Hermes does not implement it.
 */

import { groupNumber } from "@/lib/intl";

/**
 * Date pattern preference. `"system"` defers to the runtime locale; every other
 * value is an explicit pattern rendered by {@link formatDate}.
 */
export type DateFormatPreference =
  | "system"
  | "dd/MM/yyyy"
  | "MM/dd/yyyy"
  | "yyyy-MM-dd"
  | "d MMM yyyy"
  | "MMM d, yyyy";

/**
 * First day of the week. `"system"` (or `0`) resolves from the locale;
 * otherwise ISO weekday numbering — 1 = Monday … 7 = Sunday.
 */
export type FirstDayOfWeekPreference = "system" | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Everything the formatting layer needs to render a value the way the user
 * configured it. Built once from the preferences store and passed down.
 */
export type FormatSettings = {
  /** Character between integer and fraction, e.g. `"."` or `","`. */
  decimalSeparator: string;
  /** Thousands separator; an empty string turns grouping off entirely. */
  groupSeparator: string;
  /** Global fraction-digit count (0–8). */
  decimalDigits: number;
  dateFormat: DateFormatPreference;
  firstDayOfWeek: FirstDayOfWeekPreference;
  /** BCP-47 tag used for locale-dependent rendering; defaults to the runtime locale. */
  locale?: string;
};

/** Neutral defaults, mirroring the reference app's preference defaults. */
export const DEFAULT_FORMAT_SETTINGS: FormatSettings = {
  decimalSeparator: ".",
  groupSeparator: ",",
  decimalDigits: 2,
  dateFormat: "system",
  firstDayOfWeek: "system",
};

/** Options accepted by every amount formatter. */
export type AmountFormatOptions = {
  /** Explicit fraction-digit count; wins over the global preference. */
  decimalDigits?: number;
  /** Set false to suppress group separators (input fields, CSV output). */
  grouping?: boolean;
};

/**
 * Resolves the effective fraction-digit count: the explicit override when one
 * is given, otherwise the global preference. Centralised so display, rounding
 * and input all agree on one number.
 */
export function resolveDecimalDigits(
  settings: FormatSettings,
  override?: number,
): number {
  if (override !== undefined && override !== null) return clampDigits(override);
  return clampDigits(settings.decimalDigits);
}

function clampDigits(digits: number): number {
  if (!Number.isFinite(digits)) return 0;
  return Math.min(Math.max(Math.trunc(digits), 0), 20);
}

/**
 * Formats a number with the user's separators and fraction digits.
 *
 * Rounding and 3-digit grouping are done arithmetically by `groupNumber`, with
 * the user's separators applied directly — so the result never depends on ICU
 * locale symbols, and nothing here relies on Intl at all.
 */
export function formatAmount(
  value: number,
  settings: FormatSettings,
  opts: AmountFormatOptions = {},
): string {
  const digits = resolveDecimalDigits(settings, opts.decimalDigits);
  const safeValue = Number.isFinite(value) ? value : 0;
  const grouping = opts.grouping === false ? false : settings.groupSeparator !== "";

  return groupNumber(
    safeValue,
    digits,
    settings.decimalSeparator,
    grouping ? settings.groupSeparator : "",
  );
}

/** Options for {@link formatSignedAmount}. */
export type SignedAmountOptions = AmountFormatOptions & {
  /** Render a `+` for zero as well; by default zero carries no sign. */
  signZero?: boolean;
};

/**
 * Formats an amount for income/expense display: the magnitude is formatted and
 * prefixed with `+` (income) or `−` (expense, U+2212 minus). The sign always
 * comes from the value's own sign, never from a typed character.
 */
export function formatSignedAmount(
  value: number,
  settings: FormatSettings,
  opts: SignedAmountOptions = {},
): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const body = formatAmount(Math.abs(safeValue), settings, opts);

  if (safeValue < 0) return `−${body}`;
  if (safeValue > 0 || opts.signZero) return `+${body}`;
  return body;
}
