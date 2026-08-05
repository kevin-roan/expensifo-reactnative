/**
 * Money formatting.
 *
 * Pure functions: value + settings in, display string out. No persistence,
 * no React, no side effects.
 *
 * The rule everywhere: format the NUMBER first (with the user's decimal and
 * group separators), then INSERT the currency symbol according to the user's
 * position/spacing preference.
 *
 * Number formatting goes through `src/lib/intl`, never `Intl.formatToParts` —
 * Hermes does not implement it.
 */

import { currencySymbol, groupNumber } from "@/lib/intl";

/** Where the currency symbol sits relative to the digits. */
export type CurrencySymbolPosition = "locale" | "left" | "right";

/** Whether a space separates the symbol from the digits. */
export type CurrencySymbolSpacing = "space" | "none";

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
  /** When false, amounts render without any currency symbol. */
  showCurrencySymbol: boolean;
  currencySymbolPosition: CurrencySymbolPosition;
  currencySymbolSpacing: CurrencySymbolSpacing;
  dateFormat: DateFormatPreference;
  firstDayOfWeek: FirstDayOfWeekPreference;
  /** ISO code of the main currency, or null when the user set none. */
  mainCurrency: string | null;
  /** Per-currency fraction-digit overrides, keyed by ISO code. */
  currencyDecimalDigits?: Record<string, number>;
  /** BCP-47 tag used for locale-dependent rendering; defaults to the runtime locale. */
  locale?: string;
};

/** Neutral defaults, mirroring the reference app's preference defaults. */
export const DEFAULT_FORMAT_SETTINGS: FormatSettings = {
  decimalSeparator: ".",
  groupSeparator: ",",
  decimalDigits: 2,
  showCurrencySymbol: true,
  currencySymbolPosition: "locale",
  currencySymbolSpacing: "space",
  dateFormat: "system",
  firstDayOfWeek: "system",
  mainCurrency: null,
};

/** Options accepted by every amount formatter. */
export type AmountFormatOptions = {
  /** Explicit fraction-digit count; wins over every other source. */
  decimalDigits?: number;
  /** Currency whose per-currency digit override should apply. */
  currencyCode?: string;
  /** Set false to suppress group separators (input fields, CSV output). */
  grouping?: boolean;
};

/**
 * Resolves the effective fraction-digit count.
 *
 * Priority: explicit override → per-currency override → global preference.
 * Centralised so display, rounding and input all agree on one number.
 */
export function resolveDecimalDigits(
  settings: FormatSettings,
  override?: number,
  currencyCode?: string | null,
): number {
  if (override !== undefined && override !== null) return clampDigits(override);
  if (currencyCode) {
    const perCurrency = settings.currencyDecimalDigits?.[currencyCode];
    if (perCurrency !== undefined && perCurrency !== null) {
      return clampDigits(perCurrency);
    }
  }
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
  const digits = resolveDecimalDigits(settings, opts.decimalDigits, opts.currencyCode);
  const safeValue = Number.isFinite(value) ? value : 0;
  const grouping = opts.grouping === false ? false : settings.groupSeparator !== "";

  return groupNumber(
    safeValue,
    digits,
    settings.decimalSeparator,
    grouping ? settings.groupSeparator : "",
  );
}

/**
 * Formats a number and attaches the currency symbol.
 *
 * Fraction digits resolve through {@link resolveDecimalDigits} with
 * `currencyCode` in play, then {@link insertCurrencySymbol} places the symbol.
 */
export function formatCurrency(
  value: number,
  currencyCode: string | null | undefined,
  settings: FormatSettings,
  opts: AmountFormatOptions = {},
): string {
  const code = currencyCode ?? opts.currencyCode ?? null;
  const formatted = formatAmount(value, settings, { ...opts, currencyCode: code ?? undefined });
  if (!code) return formatted;
  return insertCurrencySymbol(formatted, currencySymbolFor(code), settings);
}

/** Options for {@link formatSignedAmount}. */
export type SignedAmountOptions = AmountFormatOptions & {
  /** Attach the symbol for this currency. */
  currencyCode?: string;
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
  const body = opts.currencyCode
    ? formatCurrency(Math.abs(safeValue), opts.currencyCode, settings, opts)
    : formatAmount(Math.abs(safeValue), settings, opts);

  if (safeValue < 0) return `−${body}`;
  if (safeValue > 0 || opts.signZero) return `+${body}`;
  return body;
}

/**
 * Inserts `symbol` into an already-formatted number string.
 *
 * Honours `showCurrencySymbol`, skips insertion when the string already starts
 * or ends with the symbol, and applies the configured position and spacing
 * (`"locale"` falls back to a leading symbol, as the reference does).
 */
export function insertCurrencySymbol(
  formattedValue: string,
  symbol: string,
  settings: FormatSettings,
): string {
  if (!settings.showCurrencySymbol) return formattedValue;
  if (!symbol || !formattedValue) return formattedValue;
  if (formattedValue.startsWith(symbol) || formattedValue.endsWith(symbol)) {
    return formattedValue;
  }

  const space = settings.currencySymbolSpacing === "space" ? " " : "";
  if (settings.currencySymbolPosition === "right") {
    return `${formattedValue}${space}${symbol}`;
  }
  return `${symbol}${space}${formattedValue}`;
}

const symbolCache = new Map<string, string>();

/**
 * Returns the display symbol for an ISO currency code (e.g. `USD` → `$`),
 * falling back to the code itself when the runtime cannot resolve one.
 */
export function currencySymbolFor(currencyCode: string): string {
  if (!currencyCode) return "";
  const cached = symbolCache.get(currencyCode);
  if (cached !== undefined) return cached;

  const symbol = lookupSymbol(currencyCode);
  symbolCache.set(currencyCode, symbol);
  return symbol;
}

const lookupSymbol = currencySymbol;
