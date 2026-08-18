/**
 * Wall-clock ↔ instant conversion for a named IANA zone.
 *
 * Both directions are needed by CSV: reading a cell that carries no offset
 * means anchoring it in the user's zone, and writing a record back out means
 * rendering its instant as the wall clock the record was entered in. Keeping
 * the pair here stops the reader and the writer disagreeing by an hour.
 */

import { zonedFields, type ZonedFields } from "@/lib/intl";

/** How far `timeZone` runs ahead of UTC at the given instant, in ms. */
export function zoneOffset(instant: number, timeZone: string): number {
  const f = zonedFields(new Date(instant), timeZone);
  const asUtc = Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second);
  return asUtc - instant;
}

/**
 * Turns wall-clock calendar fields into an instant, reading them as local time
 * in `timeZone`. The offset is applied twice because the offset itself depends
 * on the instant: the first pass lands close enough to pick the right side of
 * a daylight-saving transition, the second corrects for it.
 */
export function epochFromWallClock(
  fields: readonly [number, number, number, number, number, number],
  timeZone: string,
): number {
  const [year, month, day, hour, minute, second] = fields;
  const naive = Date.UTC(year, month - 1, day, hour, minute, second);
  try {
    const firstPass = naive - zoneOffset(naive, timeZone);
    return naive - zoneOffset(firstPass, timeZone);
  } catch {
    // An unusable zone name falls back to the device's own offset.
    return new Date(year, month - 1, day, hour, minute, second).getTime();
  }
}

const pad = (value: number, width = 2): string =>
  String(Math.abs(value)).padStart(width, "0");

/**
 * The instant as an ISO 8601 string in `timeZone`, offset included — the shape
 * the reference application writes into its CSV, e.g.
 * `2026-01-15T09:30:00.000+01:00`. The offset is what makes the string
 * unambiguous: re-reading it never needs to guess a zone.
 */
export function isoInZone(instant: Date, timeZone: string): string {
  let fields: ZonedFields;
  let offset: number;
  try {
    fields = zonedFields(instant, timeZone);
    offset = zoneOffset(instant.getTime(), timeZone);
  } catch {
    fields = {
      year: instant.getFullYear(),
      month: instant.getMonth() + 1,
      day: instant.getDate(),
      hour: instant.getHours(),
      minute: instant.getMinutes(),
      second: instant.getSeconds(),
    };
    offset = -instant.getTimezoneOffset() * 60_000;
  }

  const date = `${pad(fields.year, 4)}-${pad(fields.month)}-${pad(fields.day)}`;
  const time = `${pad(fields.hour)}:${pad(fields.minute)}:${pad(fields.second)}`;
  const milliseconds = pad(instant.getMilliseconds(), 3);

  const totalMinutes = Math.round(offset / 60_000);
  const sign = totalMinutes < 0 ? "-" : "+";
  const zone = `${sign}${pad(Math.trunc(Math.abs(totalMinutes) / 60))}:${pad(
    Math.abs(totalMinutes) % 60,
  )}`;

  return `${date}T${time}.${milliseconds}${zone}`;
}
