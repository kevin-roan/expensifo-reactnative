import { placeholders, queryAll, transaction } from "@/db/client";
import { CategoryTypeValue, type CategoryKind } from "@/db/enums";
import { invalidate, invalidateWithCascade } from "@/db/events";
import { zonedFields } from "@/lib/intl";

/**
 * Tags have no table of their own: `records_tags(record_id, tag_name)` is the
 * whole model. A tag therefore EXISTS exactly while at least one record still
 * carries it, and vanishes when the last association goes. There is no
 * "create tag" — a tag is created by putting it on a record — and deleting a
 * tag only drops associations; the records themselves are never touched.
 */

/** A tag together with how many records carry it. */
export type TagUsage = {
  tag: string;
  recordCount: number;
};

/** A tag together with the summed (signed) value of its records. */
export type TagTotal = {
  tag: string;
  total: number;
};

/** A tag is one token: no whitespace, no commas. */
const TAG_NAME_PATTERN = /^[^\s,]+$/;

export function isValidTagName(name: string): boolean {
  return TAG_NAME_PATTERN.test(name.trim());
}

/** Thrown when a write is refused because a tag name is not a single token. */
export class InvalidTagNameError extends Error {
  readonly tagName: string;

  constructor(tagName: string) {
    super("A tag must be a single word, without spaces or commas.");
    this.name = "InvalidTagNameError";
    this.tagName = tagName;
  }
}

type TagNameRow = { tag_name: string };
type TagCountRow = { tag_name: string; record_count: number };
type TagIntervalRow = {
  tag_name: string;
  value: number;
  datetime: number;
  timezone: string | null;
};

const byName = (a: string, b: string): number => a.localeCompare(b);

/** Trims, drops blanks, de-duplicates and rejects anything that is not a token. */
function normaliseTags(tags: readonly string[]): string[] {
  const cleaned: string[] = [];
  for (const raw of tags) {
    const tag = raw.trim();
    if (tag.length === 0) continue;
    if (!TAG_NAME_PATTERN.test(tag)) throw new InvalidTagNameError(raw);
    if (!cleaned.includes(tag)) cleaned.push(tag);
  }
  return cleaned;
}

/** Every tag in use, alphabetically. */
export async function getAllTags(): Promise<string[]> {
  const tags = await queryAll<TagNameRow, string>(
    "SELECT DISTINCT tag_name FROM records_tags",
    [],
    (row) => row.tag_name,
  );
  return tags.sort(byName);
}

export function getTagsForRecord(recordId: number): Promise<string[]> {
  return queryAll<TagNameRow, string>(
    "SELECT tag_name FROM records_tags WHERE record_id = ? ORDER BY tag_name",
    [recordId],
    (row) => row.tag_name,
  );
}

/** Replaces a record's tags wholesale — the only way a tag comes into being. */
export async function setTagsForRecord(
  recordId: number,
  tags: readonly string[],
): Promise<void> {
  const cleaned = normaliseTags(tags);
  await transaction(async (db) => {
    await db.runAsync("DELETE FROM records_tags WHERE record_id = ?", [recordId]);
    for (const tag of cleaned) {
      await db.runAsync(
        "INSERT OR IGNORE INTO records_tags (record_id, tag_name) VALUES (?, ?)",
        [recordId, tag],
      );
    }
  });
  invalidate("tags");
  invalidateWithCascade("records");
}

/**
 * Renames a tag across every record. When `newName` already exists the two
 * merge: `INSERT OR REPLACE` absorbs the collision on a record that carried
 * both, so no association is lost and none is duplicated.
 */
export async function renameTag(oldName: string, newName: string): Promise<void> {
  const target = newName.trim();
  if (!TAG_NAME_PATTERN.test(target)) throw new InvalidTagNameError(newName);
  if (target === oldName) return;

  await transaction(async (db) => {
    const rows = await db.getAllAsync<{ record_id: number }>(
      "SELECT record_id FROM records_tags WHERE tag_name = ?",
      [oldName],
    );
    await db.runAsync("DELETE FROM records_tags WHERE tag_name = ?", [oldName]);
    for (const row of rows) {
      await db.runAsync(
        "INSERT OR REPLACE INTO records_tags (record_id, tag_name) VALUES (?, ?)",
        [row.record_id, target],
      );
    }
  });
  invalidate("tags");
  invalidateWithCascade("records");
}

/** Drops the tag from every record. The records survive untouched. */
export async function deleteTag(name: string): Promise<void> {
  await transaction(async (db) => {
    await db.runAsync("DELETE FROM records_tags WHERE tag_name = ?", [name]);
  });
  invalidate("tags");
  invalidateWithCascade("records");
}

/** Bulk form of {@link deleteTag}, for the tags screen's multi-selection. */
export async function deleteTags(names: readonly string[]): Promise<void> {
  if (names.length === 0) return;
  await transaction(async (db) => {
    await db.runAsync(
      `DELETE FROM records_tags WHERE tag_name IN (${placeholders(names.length)})`,
      [...names],
    );
  });
  invalidate("tags");
  invalidateWithCascade("records");
}

/**
 * Tags ordered by how recently they were last used. Grouping first and ordering
 * by `MAX(datetime)` is deliberate: ordering distinct rows by a per-row column
 * leaves SQLite free to pick any row per tag, which is not the intent.
 */
export function getRecentlyUsedTags(limit = 10): Promise<string[]> {
  return queryAll<TagNameRow, string>(
    `SELECT rt.tag_name AS tag_name
       FROM records_tags AS rt
       INNER JOIN records AS r ON rt.record_id = r.id
      GROUP BY rt.tag_name
      ORDER BY MAX(r.datetime) DESC
      LIMIT ?`,
    [limit],
    (row) => row.tag_name,
  );
}

/** The tags most often applied to records of one category. */
export function getMostUsedTagsForCategory(
  categoryName: string,
  kind: CategoryKind,
  limit = 5,
): Promise<string[]> {
  return queryAll<TagNameRow, string>(
    `SELECT rt.tag_name AS tag_name
       FROM records_tags AS rt
       INNER JOIN records AS r ON rt.record_id = r.id
      WHERE r.category_name = ? AND r.category_type = ?
      GROUP BY rt.tag_name
      ORDER BY COUNT(*) DESC
      LIMIT ?`,
    [categoryName, CategoryTypeValue[kind], limit],
    (row) => row.tag_name,
  );
}

/**
 * What the record editor offers as one-tap chips: the top four tags for the
 * chosen category, plus the four most recent overall, minus what is already on
 * the record.
 */
export async function getSuggestedTags(
  categoryName: string,
  kind: CategoryKind,
  alreadySelected: readonly string[] = [],
): Promise<string[]> {
  const [forCategory, recent] = await Promise.all([
    getMostUsedTagsForCategory(categoryName, kind, 4),
    getRecentlyUsedTags(4),
  ]);
  const excluded = new Set(alreadySelected);
  const suggested: string[] = [];
  for (const tag of [...forCategory, ...recent]) {
    if (excluded.has(tag) || suggested.includes(tag)) continue;
    suggested.push(tag);
  }
  return suggested;
}

/** Usage counts for the tags screen, alphabetically. */
export async function getTagUsageCounts(): Promise<TagUsage[]> {
  const usages = await queryAll<TagCountRow, TagUsage>(
    `SELECT tag_name, COUNT(*) AS record_count
       FROM records_tags
      GROUP BY tag_name`,
    [],
    (row) => ({ tag: row.tag_name, recordCount: row.record_count }),
  );
  return usages.sort((a, b) => byName(a.tag, b.tag));
}

/** The calendar fields of a local `Date`, as a comparable wall-clock number. */
function localWallClockMs(date: Date): number {
  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
  );
}

/** Milliseconds a UTC instant reads as on the wall clock of `zone`. */
function wallClockMs(instant: number, zone: string | null): number {
  if (!zone) return instant;
  try {
    const f = zonedFields(new Date(instant), zone);
    return Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second);
  } catch {
    return instant;
  }
}

/**
 * Shifts a wall-clock date by whole calendar days. Built from calendar fields
 * rather than by adding 86 400 000 ms, so a day that is 23 or 25 hours long
 * across a DST transition still moves the boundary by exactly one day.
 */
const shiftDays = (date: Date, days: number): Date =>
  new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );

/**
 * Totals per tag over an interval, for the statistics screen. Transfers are
 * excluded — they move money rather than earn or spend it, and counting them
 * would double every total. The SQL window is widened by a day so that records
 * from any zone are seen, then each record is re-tested against ITS OWN zone.
 */
export async function getAggregatedTotalsByTag(
  from: Date,
  to: Date,
  profileId: number | null = null,
): Promise<TagTotal[]> {
  const rows = await queryAll<TagIntervalRow, TagIntervalRow>(
    `SELECT rt.tag_name AS tag_name, r.value AS value,
            r.datetime AS datetime, r.timezone AS timezone
       FROM records_tags AS rt
       INNER JOIN records AS r ON rt.record_id = r.id
      WHERE r.datetime >= ? AND r.datetime <= ?
        AND r.transfer_wallet_id IS NULL
        AND (? IS NULL OR r.profile_id = ?)`,
    [shiftDays(from, -1).getTime(), shiftDays(to, 1).getTime(), profileId, profileId],
    (row) => row,
  );

  const fromWall = localWallClockMs(from);
  const toWall = localWallClockMs(to);
  const totals = new Map<string, number>();
  for (const row of rows) {
    const wall = wallClockMs(row.datetime, row.timezone);
    if (wall < fromWall || wall > toWall) continue;
    totals.set(row.tag_name, (totals.get(row.tag_name) ?? 0) + row.value);
  }

  return [...totals]
    .map(([tag, total]) => ({ tag, total }))
    .sort((a, b) => b.total - a.total);
}
