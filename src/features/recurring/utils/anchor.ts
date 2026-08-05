import type { CustomIntervalUnit, RecurrentPeriod } from "@/db/enums";
import type { RecurringPattern } from "@/db/repositories/recurring";
import type { DateFormatPreference, FormatSettings } from "@/lib/format";
import { formatDate, formatDayHeader } from "@/lib/format";
import { deviceTimezone, localFieldsInZone } from "@/lib/recordFilters";

/**
 * Everything the patterns list derives from a pattern's ANCHOR — the date the
 * pattern was first set on. The reference reads that date in the pattern's own
 * zone, so a pattern entered at 00:30 in Tokyo keeps its Tokyo weekday here.
 */

/** The calendar unit a recurrence effectively steps in. */
export type UnitBucket = "day" | "week" | "month" | "year";

/**
 * Classifies a recurrence into the unit that drives its subtitle and sort
 * order. A custom "every 2 weeks" behaves exactly like the fixed two-week
 * period; anything unrecognised falls back to the month bucket, as in the
 * reference.
 */
export function unitBucketFor(
  period: RecurrentPeriod | null,
  customUnit: CustomIntervalUnit | null,
): UnitBucket {
  switch (period) {
    case "everyDay":
      return "day";
    case "everyWeek":
    case "everyTwoWeeks":
    case "everyFourWeeks":
      return "week";
    case "everyYear":
      return "year";
    case "custom":
      switch (customUnit) {
        case "day":
          return "day";
        case "week":
          return "week";
        case "year":
          return "year";
        default:
          return "month";
      }
    default:
      return "month";
  }
}

/** The anchor's wall-clock fields, read in the zone the pattern was made in. */
function anchorFields(pattern: RecurringPattern) {
  return localFieldsInZone(pattern.datetime, pattern.timezone ?? deviceTimezone());
}

/**
 * The anchor as a LOCAL date carrying the same calendar day, which is what the
 * formatters (and `Date.getDay`) work on. Time of day is dropped deliberately:
 * only the day matters to the subtitle and the ordering.
 */
export function anchorDate(pattern: RecurringPattern): Date {
  const fields = anchorFields(pattern);
  return new Date(fields.year, fields.month - 1, fields.day);
}

/**
 * `formatDate` renders any token pattern it is handed; the preference union
 * simply does not name a year-less one, which is what the yearly subtitle
 * ("Jan 5", as the reference's `DateFormat.MMMd`) needs.
 */
const MONTH_DAY_FORMAT = "MMM d" as DateFormatPreference;

/**
 * The row subtitle: the weekday for week-based recurrences, the day of the
 * month for month-based ones, month + day for yearly, and nothing at all for
 * daily — a daily pattern has no distinguishing anchor.
 */
export function anchorSubtitle(
  pattern: RecurringPattern,
  bucket: UnitBucket,
  settings: FormatSettings,
): string | null {
  const date = anchorDate(pattern);
  switch (bucket) {
    case "day":
      return null;
    case "week":
      return formatDayHeader(date, settings).weekday;
    case "year":
      return formatDate(date, { ...settings, dateFormat: MONTH_DAY_FORMAT });
    case "month":
      return `Day ${date.getDate()}`;
  }
}

/**
 * The reference's in-group ordering: by weekday inside a week bucket, by
 * (month, day) inside a yearly one, and by day of the month everywhere else.
 * `Date.getDay` is Sunday-based, so it is shifted to match the reference's
 * Monday-based `weekday`.
 */
export function compareByAnchor(
  bucket: UnitBucket,
): (a: RecurringPattern, b: RecurringPattern) => number {
  return (a, b) => {
    const first = anchorDate(a);
    const second = anchorDate(b);
    if (bucket === "week") {
      return isoWeekday(first) - isoWeekday(second);
    }
    if (bucket === "year") {
      const byMonth = first.getMonth() - second.getMonth();
      return byMonth !== 0 ? byMonth : first.getDate() - second.getDate();
    }
    return first.getDate() - second.getDate();
  };
}

/** Monday = 1 … Sunday = 7. */
function isoWeekday(date: Date): number {
  return ((date.getDay() + 6) % 7) + 1;
}
