import type { CustomIntervalUnit, RecurrentPeriod } from "@/db/enums";
import { zonedFields } from "@/lib/intl";

/**
 * The pure recurrence engine: given a pattern's anchor, period and IANA zone it
 * produces the instants the pattern falls on. No database, no formatting.
 *
 * Two rules make the arithmetic correct and are easy to get wrong:
 *
 * 1. Stepping happens in the PATTERN'S OWN zone, on CALENDAR FIELDS
 *    (`year, month, day + n`) — never by adding milliseconds. A pattern entered
 *    at 09:00 stays at 09:00 across a daylight-saving boundary.
 * 2. Month-based periods re-read the ANCHOR's day of month every step, so a
 *    pattern anchored on the 30th clamps to Feb 29 and then returns to Mar 30
 *    instead of sticking at 29 forever.
 */

/** The slice of a pattern the engine needs. Repository models are supersets. */
export type RecurrencePattern = {
  /** First occurrence, as a UTC instant. */
  datetime: Date;
  /** IANA zone captured when the pattern was created. */
  timezone: string | null;
  period: RecurrentPeriod | null;
  customIntervalValue: number | null;
  customIntervalUnit: CustomIntervalUnit | null;
  /** Inclusive last day the pattern may produce, or null for open-ended. */
  endDate: Date | null;
  /** Last occurrence already materialised; stepping resumes from here. */
  lastUpdate: Date | null;
};

type ZonedFields = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

type Step = { amount: number; unit: "day" | "month" };

/** Stops a malformed pattern from looping forever. */
const MAX_OCCURRENCES = 5000;

function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/** The pattern's zone, falling back to the device's when it was never stored. */
function zoneOf(pattern: RecurrencePattern): string {
  const zone = pattern.timezone?.trim();
  return zone && zone.length > 0 ? zone : deviceTimeZone();
}

/** Wall-clock calendar fields an instant shows as in `zone`. */
function fieldsInZone(instant: Date, zone: string): ZonedFields {
  return zonedFields(instant, zone);
}

/** How far `zone` is ahead of UTC at `utcMillis`, in milliseconds. */
function offsetAt(utcMillis: number, zone: string): number {
  const f = fieldsInZone(new Date(utcMillis), zone);
  const asUtc = Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second);
  return asUtc - Math.floor(utcMillis / 1000) * 1000;
}

/** The instant at which `zone` shows exactly these wall-clock fields. */
function instantFromFields(fields: ZonedFields, zone: string): Date {
  const wall = Date.UTC(
    fields.year,
    fields.month - 1,
    fields.day,
    fields.hour,
    fields.minute,
    fields.second,
  );
  const firstGuess = wall - offsetAt(wall, zone);
  const refined = wall - offsetAt(firstGuess, zone);
  return new Date(refined);
}

/** Calendar fields of a UTC millisecond value — used to normalise overflow. */
function fieldsFromUtc(millis: number): ZonedFields {
  const date = new Date(millis);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    second: date.getUTCSeconds(),
  };
}

/** Adds days by calendar construction: `day + n` overflows into the next month. */
function addDays(current: ZonedFields, anchor: ZonedFields, amount: number): ZonedFields {
  return fieldsFromUtc(
    Date.UTC(
      current.year,
      current.month - 1,
      current.day + amount,
      anchor.hour,
      anchor.minute,
      anchor.second,
    ),
  );
}

/**
 * Adds months, always rebuilding from the ANCHOR's day of month. When that day
 * does not exist in the target month the occurrence lands on the month's last
 * day — but the next step starts from the anchor day again, so the clamp does
 * not propagate.
 */
function addMonths(current: ZonedFields, anchor: ZonedFields, amount: number): ZonedFields {
  let year = current.year;
  let month = current.month + amount;
  if (month > 12) {
    year += Math.floor((month - 1) / 12);
    month = ((month - 1) % 12) + 1;
  }

  const candidate = Date.UTC(
    year,
    month - 1,
    anchor.day,
    anchor.hour,
    anchor.minute,
    anchor.second,
  );
  if (new Date(candidate).getUTCMonth() + 1 === month) return fieldsFromUtc(candidate);

  // Day 0 of the following month is the last day of the target month.
  return fieldsFromUtc(
    Date.UTC(year, month, 0, anchor.hour, anchor.minute, anchor.second),
  );
}

/** The step a period takes, or null when the pattern cannot be stepped. */
function stepFor(pattern: RecurrencePattern): Step | null {
  switch (pattern.period) {
    case "everyDay":
      return { amount: 1, unit: "day" };
    case "everyWeek":
      return { amount: 7, unit: "day" };
    case "everyTwoWeeks":
      return { amount: 14, unit: "day" };
    case "everyFourWeeks":
      return { amount: 28, unit: "day" };
    case "everyMonth":
      return { amount: 1, unit: "month" };
    case "everyThreeMonths":
      return { amount: 3, unit: "month" };
    case "everyFourMonths":
      return { amount: 4, unit: "month" };
    case "everyYear":
      return { amount: 12, unit: "month" };
    case "custom":
      return customStep(pattern);
    default:
      return null;
  }
}

/** An incomplete custom interval yields no step, so only the anchor is emitted. */
function customStep(pattern: RecurrencePattern): Step | null {
  const value = pattern.customIntervalValue;
  const unit = pattern.customIntervalUnit;
  if (unit === null || value === null || value <= 0) return null;
  switch (unit) {
    case "day":
      return { amount: value, unit: "day" };
    case "week":
      return { amount: value * 7, unit: "day" };
    case "month":
      return { amount: value, unit: "month" };
    case "year":
      return { amount: value * 12, unit: "month" };
    default:
      return null;
  }
}

/** The occurrence following `cursor`, or null when the pattern cannot step. */
export function nextOccurrence(cursor: Date, pattern: RecurrencePattern): Date | null {
  const step = stepFor(pattern);
  if (!step) return null;

  const zone = zoneOf(pattern);
  const anchor = fieldsInZone(pattern.datetime, zone);
  const current = fieldsInZone(cursor, zone);
  const next =
    step.unit === "day"
      ? addDays(current, anchor, step.amount)
      : addMonths(current, anchor, step.amount);
  return instantFromFields(next, zone);
}

/**
 * Every occurrence up to `requestedEnd`, inclusive. Generation resumes from
 * `lastUpdate` when the pattern has already been materialised once; otherwise
 * the anchor itself is the first occurrence.
 *
 * A pattern whose window closes before it has even started produces nothing —
 * not even the anchor.
 */
export function generateOccurrences(
  pattern: RecurrencePattern,
  requestedEnd: Date,
): Date[] {
  const patternEnd = pattern.endDate;
  const end =
    patternEnd && patternEnd.getTime() < requestedEnd.getTime() ? patternEnd : requestedEnd;

  const occurrences: Date[] = [];
  let cursor = pattern.lastUpdate;
  if (!cursor) {
    cursor = pattern.datetime;
    occurrences.push(new Date(cursor.getTime()));
  }

  if (end.getTime() < cursor.getTime()) return [];

  while (occurrences.length < MAX_OCCURRENCES) {
    const next = nextOccurrence(cursor, pattern);
    if (!next || next.getTime() <= cursor.getTime()) break;
    if (next.getTime() > end.getTime()) break;
    occurrences.push(next);
    cursor = next;
  }
  return occurrences;
}

/**
 * The first occurrence strictly after `now`, or null once the pattern's end
 * date has passed. Used by the patterns screen, which shows what is coming.
 */
export function nextOccurrenceAfter(
  pattern: RecurrencePattern,
  now: Date = new Date(),
): Date | null {
  const endDate = pattern.endDate;
  if (endDate && endDate.getTime() < now.getTime()) return null;

  const withinEnd = (candidate: Date): Date | null =>
    endDate && candidate.getTime() > endDate.getTime() ? null : candidate;

  let cursor = pattern.datetime;
  if (cursor.getTime() > now.getTime()) return withinEnd(cursor);

  for (let step = 0; step < MAX_OCCURRENCES; step += 1) {
    const next = nextOccurrence(cursor, pattern);
    if (!next || next.getTime() <= cursor.getTime()) return null;
    if (next.getTime() > now.getTime()) return withinEnd(next);
    cursor = next;
  }
  return null;
}

const FIXED_PERIOD_LABELS: Record<Exclude<RecurrentPeriod, "custom">, string> = {
  everyDay: "Every day",
  everyWeek: "Every week",
  everyTwoWeeks: "Every two weeks",
  everyFourWeeks: "Every four weeks",
  everyMonth: "Every month",
  everyThreeMonths: "Every three months",
  everyFourMonths: "Every four months",
  everyYear: "Every year",
};

/** Human label for a period, expanding `custom` into its concrete interval. */
export function periodLabel(
  period: RecurrentPeriod | null,
  customValue: number | null = null,
  customUnit: CustomIntervalUnit | null = null,
): string {
  if (period === null) return "";
  if (period !== "custom") return FIXED_PERIOD_LABELS[period];
  if (customValue === null || customValue <= 0 || customUnit === null) return "Custom";
  if (customValue === 1) return `Every ${customUnit}`;
  return `Every ${customValue} ${customUnit}s`;
}
