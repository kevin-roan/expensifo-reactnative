import { execute, placeholders, queryAll, queryFirst, queryValue, transaction } from "@/db/client";
import { CategoryTypeValue, categoryKindFromCode, type CategoryKind } from "@/db/enums";
import { invalidateWithCascade } from "@/db/events";
import type { RecordRow } from "@/db/rows";
import { deviceTimezone, isWithinLocalInterval } from "@/lib/recordFilters";

import { ensureCategoryExists } from "./categories";

/**
 * Every read and write of the `records` table.
 *
 * Three invariants hold everywhere below:
 * - `value` is signed and the sign comes from the CATEGORY KIND, never from
 *   the caller. `signedValue` is applied on every write.
 * - A transfer is ONE row: the source wallet in `wallet_id` with a negative
 *   `value`, the destination in `transfer_wallet_id`, and `transfer_value`
 *   only when the two wallets hold different currencies.
 * - Rows are scoped by `profile_id` on every read and stamped on every write.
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
  walletId: number | null;
  transferWalletId: number | null;
  transferValue: number | null;
  profileId: number | null;
  /** Set on generated occurrences that are not persisted yet. */
  isFutureRecord?: boolean;
  /** Set on the copy a transfer shows to its destination wallet. */
  isDestinationTransferView?: boolean;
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
  walletId?: number | null;
  transferWalletId?: number | null;
  /** The arriving amount, only when the two wallets differ in currency. */
  transferValue?: number | null;
  profileId: number;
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
  "recurrence_id, wallet_id, transfer_wallet_id, transfer_value, profile_id";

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
    walletId: row.wallet_id,
    transferWalletId: row.transfer_wallet_id,
    transferValue: row.transfer_value,
    profileId: row.profile_id,
  };
}

/** The bound values for `WRITE_COLUMNS`, with the sign already derived. */
function writeValues(input: RecordInput, recurrenceId: string | null) {
  const transferWalletId = input.transferWalletId ?? null;
  const value = signedValue(input.amount, input.category.kind);
  return [
    input.title,
    // Money always leaves the source wallet of a transfer.
    transferWalletId === null ? value : -Math.abs(value),
    input.utcDate.getTime(),
    input.timezone ?? deviceTimezone(),
    input.category.name,
    CategoryTypeValue[input.category.kind],
    input.description ?? null,
    recurrenceId,
    input.walletId ?? null,
    transferWalletId,
    input.transferValue ?? null,
    input.profileId,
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

export function getAllRecords(profileId?: number): Promise<Record[]> {
  const filter = profileId === undefined ? "" : "WHERE m.profile_id = ?";
  return queryAll<RecordJoinRow, Record>(
    `${RECORD_SELECT} ${filter} GROUP BY m.id`,
    profileId === undefined ? [] : [profileId],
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
export async function getRecordsInInterval(
  from: Date,
  to: Date,
  profileId?: number,
): Promise<Record[]> {
  const filter = profileId === undefined ? "" : "AND m.profile_id = ?";
  const params: (number | string)[] = [
    shiftDays(from, -1).getTime(),
    shiftDays(to, 1).getTime(),
  ];
  if (profileId !== undefined) params.push(profileId);

  const widened = await queryAll<RecordJoinRow, Record>(
    `${RECORD_SELECT} WHERE m.datetime >= ? AND m.datetime <= ? ${filter} GROUP BY m.id`,
    params,
    mapRecord,
  );
  return widened.filter((record) => isWithinLocalInterval(record, from, to));
}

export function countRecords(profileId?: number): Promise<number> {
  const filter = profileId === undefined ? "" : "WHERE profile_id = ?";
  return queryValue<number>(
    `SELECT COUNT(*) AS count FROM records ${filter}`,
    profileId === undefined ? [] : [profileId],
    0,
  );
}

/** The instant of the oldest record, which bounds the "all records" view. */
export async function getFirstRecordDate(profileId?: number): Promise<Date | null> {
  const filter = profileId === undefined ? "" : "WHERE profile_id = ?";
  const first = await queryFirst<{ datetime: number }, number>(
    `SELECT datetime FROM records ${filter} ORDER BY datetime ASC LIMIT 1`,
    profileId === undefined ? [] : [profileId],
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
    `INSERT INTO records (${WRITE_COLUMNS}) VALUES (${placeholders(12)})`,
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

/**
 * Deletes a record. With `restoreAmountOnDelete` false the wallet keeps the
 * balance it had: the record's value is folded into the wallet's initial
 * amount, so removing the row does not move the balance.
 */
export async function deleteRecord(
  id: number,
  restoreAmountOnDelete: boolean,
): Promise<void> {
  const record = await getRecordById(id);
  if (record === null) return;

  await transaction(async (db) => {
    // Tags go with it: a trigger deletes them.
    await db.runAsync("DELETE FROM records WHERE id = ?", [id]);
    if (!restoreAmountOnDelete && record.walletId !== null) {
      await db.runAsync(
        "UPDATE wallets SET initial_amount = initial_amount + ? WHERE id = ?",
        [record.value, record.walletId],
      );
    }
  });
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
    if (record === null || record.category === null || record.profileId === null) continue;
    await insertRecord({
      amount: record.value,
      title: record.title,
      description: record.description,
      category: record.category,
      tags: record.tags,
      utcDate: now,
      timezone: record.timezone,
      recurrenceId: record.recurrenceId,
      walletId: record.walletId,
      transferWalletId: record.transferWalletId,
      transferValue: record.transferValue,
      profileId: record.profileId,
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
  AND wallet_id IS ?
  AND (profile_id IS NULL OR profile_id = ?)
  AND COALESCE(description, '') = COALESCE(?, '')
`;

const duplicateMatchValues = (input: RecordInput) => [
  input.utcDate.getTime(),
  signedValue(input.amount, input.category.kind),
  input.title,
  input.category.name,
  CategoryTypeValue[input.category.kind],
  input.walletId ?? null,
  input.profileId,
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

/**
 * Import path: inserts every record that is not already there, matching on
 * date, amount, title, category, wallet, profile and description, then walks
 * the list a second time to attach tags to the rows that ended up stored.
 */
export async function addRecordsInBatch(inputs: readonly RecordInput[]): Promise<void> {
  if (inputs.length === 0) return;

  for (const input of inputs) {
    await ensureCategoryExists(input.category.name, input.category.kind);
    await execute(
      `INSERT OR IGNORE INTO records (${WRITE_COLUMNS})
       SELECT ${placeholders(12)}
       WHERE NOT EXISTS (SELECT 1 FROM records WHERE ${DUPLICATE_MATCH})`,
      [
        ...writeValues(input, input.recurrenceId ?? null),
        ...duplicateMatchValues(input),
      ],
    );
  }
  for (const input of inputs) await attachTagsToMatch(input);

  invalidateWithCascade("records");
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
