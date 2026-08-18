import { execute, placeholders, queryAll, queryFirst, queryValue, transaction } from "@/db/client";
import { CategoryTypeValue, categoryKindFromCode, type CategoryKind } from "@/db/enums";
import { invalidateWithCascade } from "@/db/events";
import type { RecordRow } from "@/db/rows";
import { deviceTimezone, isWithinLocalInterval } from "@/lib/recordFilters";

import { ensureCategoryExists } from "./categories";

/**
 * Every read and write of the `records` table.
 *
 * One invariant holds everywhere below: `value` is signed and the sign comes
 * from the CATEGORY KIND, never from the caller. `signedValue` is applied on
 * every write.
 */

/** The category as a record carries it — keyed by `(name, kind)`, no id. */
export type RecordCategory = {
  name: string;
  kind: CategoryKind;
  icon: string | null;
  iconEmoji: string | null;
};

export type Record = {
  id: number;
  /** Signed: negative for expenses, positive for income. */
  value: number;
  title: string | null;
  description: string | null;
  category: RecordCategory | null;
  tags: string[];
  /** The instant the record happened, in UTC. */
  utcDate: Date;
  /** The IANA zone captured when the record was entered. */
  timezone: string;
  recurrenceId: string | null;
  /** Set on generated occurrences that are not persisted yet. */
  isFutureRecord?: boolean;
};

/** What a caller supplies to create or rewrite a record. */
export type RecordInput = {
  /** The amount as entered. Its sign is ignored and re-derived. */
  amount: number;
  title: string | null;
  description?: string | null;
  category: RecordCategory;
  tags?: string[];
  utcDate: Date;
  timezone?: string;
  recurrenceId?: string | null;
};

/**
 * The single place the sign of an amount is decided: an expense is stored
 * negative, income positive, whatever sign the caller happened to pass.
 */
export function signedValue(amount: number, kind: CategoryKind): number {
  const magnitude = Math.abs(amount);
  return kind === "expense" ? -magnitude : magnitude;
}

type RecordJoinRow = RecordRow & {
  icon: string | null;
  icon_emoji: string | null;
  is_archived: number | null;
  tags: string | null;
};

/** Joins the category and comma-joins the tags, as the reference query does. */
const RECORD_SELECT = `
  SELECT m.*, c.icon, c.icon_emoji, c.is_archived, GROUP_CONCAT(rt.tag_name) AS tags
  FROM records m
  LEFT JOIN categories c ON m.category_name = c.name AND m.category_type = c.category_type
  LEFT JOIN records_tags rt ON m.id = rt.record_id
`;

const WRITE_COLUMNS =
  "title, value, datetime, timezone, category_name, category_type, description, " +
  "recurrence_id";

function mapRecord(row: RecordJoinRow): Record {
  return {
    id: row.id,
    value: row.value,
    title: row.title,
    description: row.description,
    category:
      row.category_name === null
        ? null
        : {
            name: row.category_name,
            kind: categoryKindFromCode(row.category_type),
            icon: row.icon,
            iconEmoji: row.icon_emoji,
          },
    tags: row.tags ? row.tags.split(",").filter((tag) => tag.length > 0) : [],
    utcDate: new Date(row.datetime),
    timezone: row.timezone ?? deviceTimezone(),
    recurrenceId: row.recurrence_id,
  };
}

/** The bound values for `WRITE_COLUMNS`, with the sign already derived. */
function writeValues(input: RecordInput, recurrenceId: string | null) {
  return [
    input.title,
    signedValue(input.amount, input.category.kind),
    input.utcDate.getTime(),
    input.timezone ?? deviceTimezone(),
    input.category.name,
    CategoryTypeValue[input.category.kind],
    input.description ?? null,
    recurrenceId,
  ];
}

const cleanTags = (tags: string[] | undefined): string[] =>
  (tags ?? []).map((tag) => tag.trim()).filter((tag) => tag.length > 0);

async function insertTags(recordId: number, tags: string[] | undefined): Promise<void> {
  for (const tag of cleanTags(tags)) {
    await execute("INSERT OR IGNORE INTO records_tags (record_id, tag_name) VALUES (?, ?)", [
      recordId,
      tag,
    ]);
  }
}

/* -------------------------------------------------------------- reads --- */

export function getRecordById(id: number): Promise<Record | null> {
  return queryFirst<RecordJoinRow, Record>(
    `${RECORD_SELECT} WHERE m.id = ? GROUP BY m.id`,
    [id],
    mapRecord,
  );
}

export function getAllRecords(): Promise<Record[]> {
  return queryAll<RecordJoinRow, Record>(
    `${RECORD_SELECT} GROUP BY m.id`,
    [],
    mapRecord,
  );
}

/** Shifts a wall-clock date by whole calendar days, DST-safe. */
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
 * Records inside a wall-clock interval, in two stages: SQL widened by ±1 day
 * (a record's own zone can push it up to a day either side of the UTC bounds),
 * then an exact re-filter in JS against each row's own timezone.
 */
export async function getRecordsInInterval(from: Date, to: Date): Promise<Record[]> {
  const widened = await queryAll<RecordJoinRow, Record>(
    `${RECORD_SELECT} WHERE m.datetime >= ? AND m.datetime <= ? GROUP BY m.id`,
    [shiftDays(from, -1).getTime(), shiftDays(to, 1).getTime()],
    mapRecord,
  );
  return widened.filter((record) => isWithinLocalInterval(record, from, to));
}

export function countRecords(): Promise<number> {
  return queryValue<number>("SELECT COUNT(*) AS count FROM records", [], 0);
}

/** The instant of the oldest record, which bounds the "all records" view. */
export async function getFirstRecordDate(): Promise<Date | null> {
  const first = await queryFirst<{ datetime: number }, number>(
    "SELECT datetime FROM records ORDER BY datetime ASC LIMIT 1",
    [],
    (row) => row.datetime,
  );
  return first === null ? null : new Date(first);
}

/** An existing record identical to `input` on date, amount, title and category. */
export function getMatchingRecord(input: RecordInput): Promise<Record | null> {
  const value = signedValue(input.amount, input.category.kind);
  const titleClause = input.title === null ? "m.title IS NULL" : "m.title = ?";
  const params: (number | string)[] = [input.utcDate.getTime(), value];
  if (input.title !== null) params.push(input.title);
  params.push(input.category.name, CategoryTypeValue[input.category.kind]);

  return queryFirst<RecordJoinRow, Record>(
    `${RECORD_SELECT}
     WHERE m.datetime = ? AND m.value = ? AND ${titleClause}
       AND m.category_name = ? AND m.category_type = ?
     GROUP BY m.id`,
    params,
    mapRecord,
  );
}

/** Titles already used in a category, for the title field's suggestions. */
export async function suggestRecordTitles(
  search: string,
  categoryName: string,
): Promise<string[]> {
  const titles = await queryAll<{ title: string | null }, string | null>(
    "SELECT DISTINCT m.title FROM records m WHERE m.title LIKE ? AND m.category_name = ?",
    [`%${search}%`, categoryName],
    (row) => row.title,
  );
  return titles.filter((title): title is string => title !== null && title.length > 0);
}

/* ------------------------------------------------------------- writes --- */

async function insertRecord(input: RecordInput): Promise<number> {
  await ensureCategoryExists(input.category.name, input.category.kind);
  const result = await execute(
    `INSERT INTO records (${WRITE_COLUMNS}) VALUES (${placeholders(8)})`,
    writeValues(input, input.recurrenceId ?? null),
  );
  const id = result.lastInsertRowId;
  await insertTags(id, input.tags);
  return id;
}

export async function addRecord(input: RecordInput): Promise<number> {
  const id = await insertRecord(input);
  invalidateWithCascade("records");
  return id;
}

/**
 * Rewrites the row and REPLACES its whole tag set. A record generated by a
 * recurring pattern stops belonging to that pattern as soon as its date or
 * its amount is edited, so the pattern never rewrites the change away.
 */
export async function updateRecord(id: number, input: RecordInput): Promise<void> {
  const existing = await getRecordById(id);
  let recurrenceId = input.recurrenceId ?? null;
  if (recurrenceId !== null && existing !== null) {
    const dateChanged = existing.utcDate.getTime() !== input.utcDate.getTime();
    const valueChanged = existing.value !== signedValue(input.amount, input.category.kind);
    if (dateChanged || valueChanged) recurrenceId = null;
  }

  await ensureCategoryExists(input.category.name, input.category.kind);
  const assignments = WRITE_COLUMNS.split(", ")
    .map((column) => `${column} = ?`)
    .join(", ");

  await transaction(async (db) => {
    await db.runAsync(`UPDATE records SET ${assignments} WHERE id = ?`, [
      ...writeValues(input, recurrenceId),
      id,
    ]);
    await db.runAsync("DELETE FROM records_tags WHERE record_id = ?", [id]);
    for (const tag of cleanTags(input.tags)) {
      await db.runAsync(
        "INSERT OR IGNORE INTO records_tags (record_id, tag_name) VALUES (?, ?)",
        [id, tag],
      );
    }
  });
  invalidateWithCascade("records");
}

/** Deletes a record. Tags go with it: a trigger removes them. */
export async function deleteRecord(id: number): Promise<void> {
  await execute("DELETE FROM records WHERE id = ?", [id]);
  invalidateWithCascade("records");
}

export async function deleteRecordsInBatch(ids: readonly number[]): Promise<void> {
  if (ids.length === 0) return;
  await execute(`DELETE FROM records WHERE id IN (${placeholders(ids.length)})`, [...ids]);
  invalidateWithCascade("records");
}

/** Copies each record onto the current instant, keeping everything else. */
export async function duplicateRecordsInBatch(ids: readonly number[]): Promise<void> {
  if (ids.length === 0) return;
  const now = new Date();
  for (const id of ids) {
    const record = await getRecordById(id);
    if (record === null || record.category === null) continue;
    await insertRecord({
      amount: record.value,
      title: record.title,
      description: record.description,
      category: record.category,
      tags: record.tags,
      utcDate: now,
      timezone: record.timezone,
      recurrenceId: record.recurrenceId,
    });
  }
  invalidateWithCascade("records");
}

/** The fields that make two records "the same record" for an import. */
const DUPLICATE_MATCH = `
  datetime = ?
  AND value = ?
  AND title IS ?
  AND category_name = ?
  AND category_type = ?
  AND COALESCE(description, '') = COALESCE(?, '')
`;

const duplicateMatchValues = (input: RecordInput) => [
  input.utcDate.getTime(),
  signedValue(input.amount, input.category.kind),
  input.title,
  input.category.name,
  CategoryTypeValue[input.category.kind],
  input.description ?? null,
];

/** Attaches tags to the row that matches `input`, whether new or pre-existing. */
async function attachTagsToMatch(input: RecordInput): Promise<void> {
  const tags = cleanTags(input.tags);
  if (tags.length === 0) return;
  const id = await queryFirst<{ id: number }, number>(
    `SELECT id FROM records WHERE ${DUPLICATE_MATCH} LIMIT 1`,
    duplicateMatchValues(input),
    (row) => row.id,
  );
  if (id !== null) await insertTags(id, tags);
}

/** How a batch insert behaves beyond the rows themselves. */
export type BatchOptions = {
  /**
   * Suppresses the invalidation, for a caller that is ALREADY inside the read
   * its own write would invalidate — pattern materialisation, which runs from
   * the records query. Announcing there re-entered that query while it was
   * still running, so every load with a due occurrence ran the whole thing
   * twice. Such a caller announces once, itself, when it is done.
   */
  silent?: boolean;
};

/**
 * Import path: inserts every record that is not already there, matching on
 * date, amount, title, category and description, then walks
 * the list a second time to attach tags to the rows that ended up stored.
 *
 * Returns how many rows were actually written, so a caller can tell "nothing
 * to do" from "the whole batch was new" instead of assuming.
 */
export async function addRecordsInBatch(
  inputs: readonly RecordInput[],
  options: BatchOptions = {},
): Promise<number> {
  if (inputs.length === 0) return 0;

  let inserted = 0;
  for (const input of inputs) {
    await ensureCategoryExists(input.category.name, input.category.kind);
    const result = await execute(
      `INSERT OR IGNORE INTO records (${WRITE_COLUMNS})
       SELECT ${placeholders(8)}
       WHERE NOT EXISTS (SELECT 1 FROM records WHERE ${DUPLICATE_MATCH})`,
      [
        ...writeValues(input, input.recurrenceId ?? null),
        ...duplicateMatchValues(input),
      ],
    );
    inserted += result.changes;
  }
  for (const input of inputs) await attachTagsToMatch(input);

  if (!options.silent) invalidateWithCascade("records");
  return inserted;
}

/** Same import path with the duplicate check off — every row is stored. */
export async function addRecordsInBatchNoDuplicateCheck(
  inputs: readonly RecordInput[],
): Promise<void> {
  if (inputs.length === 0) return;
  for (const input of inputs) await insertRecord(input);
  invalidateWithCascade("records");
}

/**
 * Removes the occurrences a recurring pattern has already generated from
 * `from` onwards, so the pattern can be re-generated or retired cleanly.
 */
export async function deleteFutureRecordsByPatternId(
  patternId: string,
  from: Date,
): Promise<void> {
  await execute("DELETE FROM records WHERE recurrence_id = ? AND datetime >= ?", [
    patternId,
    from.getTime(),
  ]);
  invalidateWithCascade("records");
}
