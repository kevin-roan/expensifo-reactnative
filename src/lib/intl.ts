/**
 * Hermes-safe Intl helpers.
 *
 * Hermes ships `Intl.NumberFormat` and `Intl.DateTimeFormat` but NOT their
 * `formatToParts` methods, so calling one throws "undefined is not a function"
 * at runtime while type-checking perfectly. Everything here is built on
 * `format()` alone and parses the result, which is why the formatters below
 * pin a fixed locale and an explicit pattern: the output shape must be known.
 *
 * No other module may call `formatToParts`.
 */

export type ZonedFields = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

/** The IANA zone of this device. */
export function deviceTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const zoneFormatters = new Map<string, Intl.DateTimeFormat>();

/**
 * `en-CA` renders ISO-ordered dates (`2026-08-05, 14:30:00`), so one regex
 * reads every field back out. An unknown zone falls back to the device's.
 */
function zoneFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = zoneFormatters.get(timeZone);
  if (cached) return cached;

  const options: Intl.DateTimeFormatOptions = {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  };

  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat("en-CA", options);
  } catch {
    formatter = new Intl.DateTimeFormat("en-CA", { ...options, timeZone: deviceTimezone() });
  }
  zoneFormatters.set(timeZone, formatter);
  return formatter;
}

const FIELDS = /(\d{4})-(\d{2})-(\d{2})\D+(\d{1,2}):(\d{2}):(\d{2})/;

/** Splits a UTC instant into the calendar fields it shows as in `timeZone`. */
export function zonedFields(instant: Date, timeZone: string): ZonedFields {
  const text = zoneFormatter(timeZone).format(instant);
  const match = FIELDS.exec(text);

  if (!match) {
    // A formatter we could not parse is worse than the device's own reading.
    return {
      year: instant.getFullYear(),
      month: instant.getMonth() + 1,
      day: instant.getDate(),
      hour: instant.getHours(),
      minute: instant.getMinutes(),
      second: instant.getSeconds(),
    };
  }

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    // Midnight reads as "24" under the h24 cycle some platforms pick.
    hour: Number(match[4]) % 24,
    minute: Number(match[5]),
    second: Number(match[6]),
  };
}

/**
 * Groups the integer part in threes and applies the caller's separators.
 * Rounding comes from `toFixed`, so no locale data is involved at all.
 */
export function groupNumber(
  value: number,
  digits: number,
  decimalSeparator: string,
  groupSeparator: string,
): string {
  const safe = Number.isFinite(value) ? value : 0;
  const fixed = Math.abs(safe).toFixed(digits);
  const [whole, fraction] = fixed.split(".");

  const grouped =
    groupSeparator === ""
      ? whole
      : whole.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);

  // `-0.00` is not a number anyone wants to read: sign only what rounds non-zero.
  const isZero = Number(fixed) === 0;
  const sign = safe < 0 && !isZero ? "-" : "";
  const body = fraction ? `${grouped}${decimalSeparator}${fraction}` : grouped;
  return `${sign}${body}`;
}

/** The device locale's own decimal and grouping separators. */
export function localeSeparators(): { decimal: string; group: string } {
  try {
    // 1234.5 renders as "1,234.5": the non-digits are the two separators.
    const text = new Intl.NumberFormat(undefined, {
      useGrouping: true,
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(1234.5);
    const symbols = text.replace(/\d/g, "");
    if (symbols.length >= 2) {
      return { decimal: symbols[symbols.length - 1], group: symbols[0] };
    }
    if (symbols.length === 1) return { decimal: symbols[0], group: "" };
  } catch {
    // Fall through to the ASCII defaults.
  }
  return { decimal: ".", group: "," };
}

/**
 * The symbol for a currency code, read by formatting zero and stripping the
 * number away. Returns the code itself when the platform does not know it.
 */
export function currencySymbol(currencyCode: string): string {
  for (const currencyDisplay of ["narrowSymbol", "symbol"] as const) {
    try {
      const text = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currencyCode,
        currencyDisplay,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(0);
      // Strip the digits, the separators they carry, and the spacing around them.
      const symbol = text.replace(/[\d\s .,]/g, "").trim();
      if (symbol) return symbol;
    } catch {
      // Unknown code or unsupported display mode — try the next strategy.
    }
  }
  return currencyCode;
}
