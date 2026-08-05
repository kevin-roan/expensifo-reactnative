/**
 * Date formatting and calendar arithmetic.
 *
 * Two rules hold throughout this file:
 *  1. Display honours the user's `dateFormat` preference; `"system"` defers to
 *     `Intl.DateTimeFormat`, every other value is an explicit pattern.
 *  2. All arithmetic uses CALENDAR-FIELD construction — `new Date(y, m, d + n)`
 *     — never millisecond addition, so a DST transition can never shift a day,
 *     week, month or year boundary.
 */

import type { FirstDayOfWeekPreference, FormatSettings } from "./money";

/** Options common to the display formatters. */
export type DateFormatOptions = {
  /** BCP-47 tag; defaults to `settings.locale`, then the runtime locale. */
  locale?: string;
  /** Render the year as two digits (`31/01/20`). */
  shortYear?: boolean;
};

function localeOf(settings: FormatSettings | undefined, opts?: DateFormatOptions): string | undefined {
  return opts?.locale ?? settings?.locale ?? undefined;
}

const MONTHS_LONG = "long" as const;

function intlPart(
  date: Date,
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, options).format(date);
}

function capitalize(text: string): string {
  return text.length === 0 ? text : text[0].toUpperCase() + text.slice(1);
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

/**
 * Renders a date against a pattern of the tokens the preference list uses:
 * `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`, `dd`, `d`, `EEEE`, `EEE`.
 * Month and weekday names come from `Intl`, the numeric fields are assembled
 * manually because no `Intl` option produces `yyyy-MM-dd` verbatim.
 */
function renderPattern(date: Date, pattern: string, locale: string | undefined): string {
  return pattern.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|EEEE|EEE/g, (token) => {
    switch (token) {
      case "yyyy":
        return String(date.getFullYear());
      case "yy":
        return pad(date.getFullYear() % 100, 2);
      case "MMMM":
        return intlPart(date, locale, { month: "long" });
      case "MMM":
        return intlPart(date, locale, { month: "short" });
      case "MM":
        return pad(date.getMonth() + 1, 2);
      case "M":
        return String(date.getMonth() + 1);
      case "dd":
        return pad(date.getDate(), 2);
      case "d":
        return String(date.getDate());
      case "EEEE":
        return intlPart(date, locale, { weekday: "long" });
      case "EEE":
        return intlPart(date, locale, { weekday: "short" });
      default:
        return token;
    }
  });
}

/**
 * Formats a calendar date using the `dateFormat` preference.
 * `"system"` renders the locale's short numeric date; any other preference is
 * rendered from its pattern (with `yyyy` narrowed to `yy` when `shortYear`).
 */
export function formatDate(
  date: Date,
  settings: FormatSettings,
  opts: DateFormatOptions = {},
): string {
  const locale = localeOf(settings, opts);
  const preference = settings.dateFormat;

  if (!preference || preference === "system") {
    return intlPart(date, locale, {
      year: opts.shortYear ? "2-digit" : "numeric",
      month: "numeric",
      day: "numeric",
    });
  }

  const pattern = opts.shortYear ? preference.replace("yyyy", "yy") : preference;
  return renderPattern(date, pattern, locale);
}

/** Formats the time of day (hours and minutes) in the locale's convention. */
export function formatTime(
  date: Date,
  settings: FormatSettings,
  opts: DateFormatOptions = {},
): string {
  return intlPart(date, localeOf(settings, opts), { hour: "numeric", minute: "2-digit" });
}

/** Formats date and time together, date first, separated by a space. */
export function formatDateTime(
  date: Date,
  settings: FormatSettings,
  opts: DateFormatOptions = {},
): string {
  return `${formatDate(date, settings, opts)} ${formatTime(date, settings, opts)}`;
}

/** The three strings a day-group header shows. */
export type DayHeaderParts = {
  /** Day of the month as a plain number, e.g. `"15"`. */
  day: string;
  /** Full weekday name, e.g. `"Monday"`. */
  weekday: string;
  /** Capitalised month and year, e.g. `"January 2026"`. */
  monthYear: string;
};

/**
 * Splits a date into the parts a records-list day header renders: the day
 * number, the weekday name and "Month Year".
 */
export function formatDayHeader(
  date: Date,
  settings: FormatSettings,
  opts: DateFormatOptions = {},
): DayHeaderParts {
  const locale = localeOf(settings, opts);
  return {
    day: String(date.getDate()),
    weekday: capitalize(intlPart(date, locale, { weekday: MONTHS_LONG })),
    monthYear: formatMonthYear(date, settings, opts),
  };
}

/** Formats "Month Year" (capitalised), the month-picker and interval header. */
export function formatMonthYear(
  date: Date,
  settings: FormatSettings,
  opts: DateFormatOptions = {},
): string {
  return capitalize(
    intlPart(date, localeOf(settings, opts), { month: MONTHS_LONG, year: "numeric" }),
  );
}

/**
 * Formats an interval the way the reference header does:
 *  - a whole calendar month collapses to "Month Year";
 *  - within one year the year is printed once, at the end;
 *  - across years both endpoints carry their year.
 * The endpoints are ordered earliest-first regardless of argument order.
 */
export function formatDateRange(
  from: Date,
  to: Date,
  settings: FormatSettings,
  opts: DateFormatOptions = {},
): string {
  const locale = localeOf(settings, opts);
  const earlier = from.getTime() <= to.getTime() ? from : to;
  const later = from.getTime() <= to.getTime() ? to : from;

  if (earlier.getDate() === 1 && isSameDay(later, endOfMonth(earlier))) {
    return formatMonthYear(earlier, settings, opts);
  }

  const monthDay: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  const monthDayYear: Intl.DateTimeFormatOptions = { ...monthDay, year: "numeric" };

  const start = intlPart(
    earlier,
    locale,
    earlier.getFullYear() === later.getFullYear() ? monthDay : monthDayYear,
  );
  return `${start} - ${intlPart(later, locale, monthDayYear)}`;
}

/** Labels {@link formatRelativeDay} substitutes for the two nearest days. */
export type RelativeDayLabels = { today: string; yesterday: string };

const DEFAULT_RELATIVE_LABELS: RelativeDayLabels = { today: "Today", yesterday: "Yesterday" };

/**
 * Returns "Today" or "Yesterday" for those two calendar days (compared in the
 * viewer's local calendar), otherwise the regular formatted date.
 */
export function formatRelativeDay(
  date: Date,
  settings: FormatSettings,
  opts: DateFormatOptions & { now?: Date; labels?: RelativeDayLabels } = {},
): string {
  const now = opts.now ?? new Date();
  const labels = opts.labels ?? DEFAULT_RELATIVE_LABELS;

  if (isSameDay(date, now)) return labels.today;
  if (isSameDay(date, addDays(now, -1))) return labels.yesterday;
  return formatDate(date, settings, opts);
}

/* -------------------------------------------------------------------------- */
/* Calendar arithmetic — calendar-field construction only.                     */
/* -------------------------------------------------------------------------- */

/** Midnight at the start of the date's own calendar day. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The last representable instant of the date's calendar day (23:59:59.999). */
export function endOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

/** Same clock time `days` calendar days later; negative values move back. */
export function addDays(date: Date, days: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
}

/**
 * Same day-of-month `months` later, clamped to the target month's length so
 * 31 January + 1 month lands on 28/29 February rather than overflowing.
 */
export function addMonths(date: Date, months: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth() + months;
  const day = Math.min(date.getDate(), lastDayOfMonth(year, month));
  return new Date(
    year,
    month,
    day,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
}

/**
 * Number of days in a month. `month` is zero-based like `Date#getMonth`, and
 * values outside 0–11 roll into the neighbouring year.
 */
export function lastDayOfMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Midnight on the 1st of the date's month. */
export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** End of the last day of the date's month. */
export function endOfMonth(date: Date): Date {
  return endOfDay(new Date(date.getFullYear(), date.getMonth() + 1, 0));
}

/** Midnight on 1 January of the date's year. */
export function startOfYear(date: Date): Date {
  return new Date(date.getFullYear(), 0, 1);
}

/** End of 31 December of the date's year. */
export function endOfYear(date: Date): Date {
  return endOfDay(new Date(date.getFullYear(), 11, 31));
}

/** True when both dates fall on the same local calendar day. */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** ISO weekday of a date: 1 = Monday … 7 = Sunday. */
function isoWeekday(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

/**
 * Resolves the first-day-of-week preference to an ISO weekday (1 = Monday).
 *
 * `"system"` (or `0`) means: Monday everywhere, except `en-US`, `pt-BR`,
 * `zh*` and `ja*` which start on Sunday, and `ar*` which starts on Saturday.
 */
export function resolveFirstDayOfWeek(
  preference: FirstDayOfWeekPreference | undefined,
  locale?: string,
): number {
  if (typeof preference === "number" && preference >= 1 && preference <= 7) {
    return preference;
  }

  const tag = (locale ?? resolveRuntimeLocale()).replace(/_/g, "-").toLowerCase();
  if (tag === "en-us" || tag.startsWith("en-us-")) return 7;
  if (tag.startsWith("pt-br")) return 7;
  if (tag.startsWith("zh")) return 7;
  if (tag.startsWith("ja")) return 7;
  if (tag.startsWith("ar")) return 6;
  return 1;
}

function resolveRuntimeLocale(): string {
  try {
    return new Intl.DateTimeFormat().resolvedOptions().locale ?? "en-US";
  } catch {
    return "en-US";
  }
}

/** Days to step back from `fromWeekday` to reach `toWeekday`, wrapping weeks. */
function daysBack(fromWeekday: number, toWeekday: number): number {
  return fromWeekday >= toWeekday ? fromWeekday - toWeekday : fromWeekday + (7 - toWeekday);
}

/** Days to step forward from `fromWeekday` to reach `toWeekday`, wrapping weeks. */
function daysForward(fromWeekday: number, toWeekday: number): number {
  return toWeekday >= fromWeekday ? toWeekday - fromWeekday : 7 - fromWeekday + toWeekday;
}

/**
 * Midnight on the first day of the week containing `date`, using the resolved
 * first-day-of-week (see {@link resolveFirstDayOfWeek}).
 */
export function startOfWeek(
  date: Date,
  firstDayOfWeek: FirstDayOfWeekPreference | undefined,
  locale?: string,
): Date {
  const first = resolveFirstDayOfWeek(firstDayOfWeek, locale);
  const offset = daysBack(isoWeekday(date), first);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset);
}

/** End of the last day of the week containing `date`. */
export function endOfWeek(
  date: Date,
  firstDayOfWeek: FirstDayOfWeekPreference | undefined,
  locale?: string,
): Date {
  const first = resolveFirstDayOfWeek(firstDayOfWeek, locale);
  const last = first === 1 ? 7 : first - 1;
  const offset = daysForward(isoWeekday(date), last);
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + offset,
    23,
    59,
    59,
    999,
  );
}

/** An inclusive half-open-in-spirit interval: `from` … `to`. */
export type DateInterval = { from: Date; to: Date };

/**
 * The custom monthly cycle containing `reference`, for a cycle that begins on
 * `startDay` of each month.
 *
 * The month is decremented when `reference.day < startDay` (the current cycle
 * began last month); `startDay` is clamped to each month's length so a 31st
 * cycle survives February; and the cycle ends one second before the next one
 * starts.
 */
export function monthCycle(reference: Date, startDay: number): DateInterval {
  const year = reference.getFullYear();
  const month = reference.getMonth() - (reference.getDate() < startDay ? 1 : 0);

  const safeStart = clamp(startDay, 1, lastDayOfMonth(year, month));
  const from = new Date(year, month, safeStart);

  const safeEnd = clamp(startDay, 1, lastDayOfMonth(year, month + 1));
  const to = new Date(year, month + 1, safeEnd, 0, 0, -1);

  return { from, to };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
