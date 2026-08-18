import type { SQLiteDatabase } from "expo-sqlite";

import {
  execute,
  getDatabase,
  queryAll,
  queryFirst,
  transaction,
} from "@/db/client";
import { invalidate } from "@/db/events";
import type {
  CategoryRow,
  PreferenceRow,
  RecordRow,
  RecordTagRow,
  RecurrentPatternRow,
} from "@/db/rows";
import { DATA_TABLES, SCHEMA_VERSION } from "@/db/schema";

import { PREFERENCES } from "./preferences";

/**
 * A backup is the JSON dump of every data table, and it lives in two places.
 *
 * The `backups` table is the automatic path: creating one is a row, so nothing
 * needs a permission, a folder or a file the user has to keep track of, and the
 * app-start runner can take one silently. `backupFile.ts` is the manual path
 * on top of the same payload — the very same JSON written out to a file to be
 * shared or saved, and read back from a file the user picked.
 *
 * Restoring MERGES into the live tables, from either source: nothing is
 * deleted, ids are remapped and anything already present is skipped.
 */

/**
 * Preference keys this repository reads. The rows are read straight off the
 * `preferences` table rather than through the typed accessor, but the KEYS come
 * from the catalogue: hard-coding them here let the settings screen and the
 * automatic-backup runner drift onto two different rows. The encoding is the
 * same one the catalogue uses ("true"/"false" for flags), so either writer works.
 */
export const BACKUP_PREFERENCE_KEYS = {
  enableAutomaticBackup: PREFERENCES.enableAutomaticBackup.key,
  backupRetentionPeriod: PREFERENCES.backupRetentionPeriod.key,
} as const;

async function readPreference(key: string): Promise<string | null> {
  return queryFirst<{ value: string }, string>(
    "SELECT value FROM preferences WHERE key = ?",
    [key],
    (row) => row.value,
  );
}

/** How long automatic backups are kept before pruning. */
export type BackupRetention = "never" | "weekly" | "monthly";

const RETENTION_DAYS: Record<BackupRetention, number | null> = {
  never: null,
  weekly: 7,
  monthly: 30,
};

const AUTOMATIC_BACKUP_THRESHOLD_MS = 60 * 60 * 1000;

/** `days` whole calendar days ago — built from fields, never by subtracting ms. */
function daysAgo(days: number): number {
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - days,
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds(),
  ).getTime();
}

/**
 * The payload shape. Field names mirror the reference application's backup so a
 * payload stays recognisable, and every entity array is a faithful table dump
 * using the raw snake_case column names.
 */
export type BackupPayload = {
  records: RecordRow[];
  categories: CategoryRow[];
  recurrent_record_patterns: RecurrentPatternRow[];
  record_tag_associations: RecordTagRow[];
  preferences: Record<string, string>;
  created_at: number;
  schema_version: number;
};

/** A backup as the list screen sees it — deliberately without the payload. */
export type BackupSummary = {
  id: number;
  name: string;
  createdAt: Date;
  sizeBytes: number;
  isAuto: boolean;
};

export type RestoreSummary = {
  recordsAdded: number;
  categoriesAdded: number;
  patternsAdded: number;
  skipped: number;
};

type BackupSummaryRow = {
  id: number;
  name: string;
  created_at: number;
  size_bytes: number;
  is_auto: number;
};

/** UTF-8 size of the payload, without depending on a TextEncoder polyfill. */
function utf8ByteLength(text: string): number {
  let bytes = 0;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      index += 1;
    } else bytes += 3;
  }
  return bytes;
}

const pad = (value: number): string => String(value).padStart(2, "0");

/**
 * A neutral, sortable name: `backup-2026-08-05T14-30-00`. It carries no app,
 * package or version identifier — only when it was taken.
 */
function generateBackupName(now: Date): string {
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  return `backup-${date}T${time}`;
}

async function dump<Row>(db: SQLiteDatabase, sql: string): Promise<Row[]> {
  return db.getAllAsync<Row>(sql, []);
}

/** Reads every data table into the payload shape. The one dump, shared. */
export async function buildBackupPayload(now: Date = new Date()): Promise<BackupPayload> {
  const db = await getDatabase();
  const preferenceRows = await dump<PreferenceRow>(
    db,
    "SELECT * FROM preferences",
  );
  return {
    records: await dump<RecordRow>(db, "SELECT * FROM records ORDER BY id"),
    categories: await dump<CategoryRow>(db, "SELECT * FROM categories"),
    recurrent_record_patterns: await dump<RecurrentPatternRow>(
      db,
      "SELECT * FROM recurrent_record_patterns",
    ),
    record_tag_associations: await dump<RecordTagRow>(
      db,
      "SELECT * FROM records_tags",
    ),
    preferences: Object.fromEntries(
      preferenceRows.map((row) => [row.key, row.value]),
    ),
    created_at: now.getTime(),
    schema_version: SCHEMA_VERSION,
  };
}

/** Reads every data table and stores the JSON dump as a new row. */
export async function createBackup(
  options: { name?: string; isAuto: boolean } = { isAuto: false },
): Promise<number> {
  const now = new Date();
  const payload = await buildBackupPayload(now);

  const serialised = JSON.stringify(payload);
  const result = await execute(
    `INSERT INTO backups (name, created_at, size_bytes, is_auto, payload)
     VALUES (?, ?, ?, ?, ?)`,
    [
      options.name?.trim() || generateBackupName(now),
      now.getTime(),
      utf8ByteLength(serialised),
      options.isAuto ? 1 : 0,
      serialised,
    ],
  );

  invalidate("backups");
  return result.lastInsertRowId;
}

/** Newest first, and never with the payload — the list would load megabytes. */
export function listBackups(): Promise<BackupSummary[]> {
  return queryAll<BackupSummaryRow, BackupSummary>(
    `SELECT id, name, created_at, size_bytes, is_auto FROM backups
     ORDER BY created_at DESC, id DESC`,
    [],
    (row) => ({
      id: row.id,
      name: row.name,
      createdAt: new Date(row.created_at),
      sizeBytes: row.size_bytes,
      isAuto: row.is_auto === 1,
    }),
  );
}

export async function deleteBackup(id: number): Promise<void> {
  await execute("DELETE FROM backups WHERE id = ?", [id]);
  invalidate("backups");
}

export async function deleteAllBackups(): Promise<void> {
  await execute("DELETE FROM backups", []);
  invalidate("backups");
}

/**
 * Coerces anything claiming to be a payload into the shape the restore expects.
 * Throws when the JSON holds no entity array at all — a file that is valid JSON
 * but not a backup must fail loudly rather than restore nothing and say it won.
 */
export function parseBackupPayload(serialised: string): BackupPayload {
  const raw = JSON.parse(serialised) as Partial<BackupPayload> | null;
  if (raw === null || typeof raw !== "object") {
    throw new Error("That file is not a backup.");
  }
  const hasEntities =
    Array.isArray(raw.records) ||
    Array.isArray(raw.categories) ||
    Array.isArray(raw.recurrent_record_patterns);
  if (!hasEntities) throw new Error("That file is not a backup.");

  return {
    records: raw.records ?? [],
    categories: raw.categories ?? [],
    recurrent_record_patterns: raw.recurrent_record_patterns ?? [],
    record_tag_associations: raw.record_tag_associations ?? [],
    preferences: raw.preferences ?? {},
    created_at: raw.created_at ?? 0,
    schema_version: raw.schema_version ?? SCHEMA_VERSION,
  };
}

/** Categories are keyed by `(name, category_type)`; duplicates are skipped. */
async function restoreCategories(
  db: SQLiteDatabase,
  payload: BackupPayload,
): Promise<{ added: number; skipped: number }> {
  let added = 0;
  let skipped = 0;

  for (const category of payload.categories) {
    const result = await db.runAsync(
      `INSERT OR IGNORE INTO categories
         (name, color, icon, icon_emoji, category_type, last_used, record_count, is_archived, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category.name,
        category.color,
        category.icon,
        category.icon_emoji,
        category.category_type,
        category.last_used,
        category.record_count,
        category.is_archived,
        category.sort_order,
      ],
    );
    if (result.changes > 0) added += 1;
    else skipped += 1;
  }

  return { added, skipped };
}

/**
 * Records are inserted only when no row already matches on the identifying
 * columns, so restoring a backup over its own data adds nothing.
 */
async function restoreRecords(
  db: SQLiteDatabase,
  payload: BackupPayload,
): Promise<{ added: number; skipped: number; recordMap: Map<number, number> }> {
  const recordMap = new Map<number, number>();
  let added = 0;
  let skipped = 0;

  for (const record of payload.records) {
    const result = await db.runAsync(
      `INSERT INTO records (title, value, datetime, timezone, category_name, category_type,
                            description, recurrence_id)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?
       WHERE NOT EXISTS (
         SELECT 1 FROM records
          WHERE datetime = ?
            AND value = ?
            AND title IS ?
            AND category_name IS ?
            AND category_type IS ?
            AND COALESCE(description, '') = COALESCE(?, '')
       )`,
      [
        record.title,
        record.value,
        record.datetime,
        record.timezone,
        record.category_name,
        record.category_type,
        record.description,
        record.recurrence_id,
        record.datetime,
        record.value,
        record.title,
        record.category_name,
        record.category_type,
        record.description,
      ],
    );

    if (result.changes > 0) {
      recordMap.set(record.id, result.lastInsertRowId);
      added += 1;
    } else skipped += 1;
  }

  return { added, skipped, recordMap };
}

/** Re-attaches the payload's tags to the ids the records were inserted under. */
async function restoreTags(
  db: SQLiteDatabase,
  payload: BackupPayload,
  recordMap: Map<number, number>,
): Promise<void> {
  for (const association of payload.record_tag_associations) {
    const recordId = recordMap.get(association.record_id);
    if (recordId === undefined) continue;
    await db.runAsync(
      "INSERT OR IGNORE INTO records_tags (record_id, tag_name) VALUES (?, ?)",
      [recordId, association.tag_name],
    );
  }
}

/** Patterns carry their own string id, which is what dedupes them. */
async function restorePatterns(
  db: SQLiteDatabase,
  payload: BackupPayload,
): Promise<{ added: number; skipped: number }> {
  let added = 0;
  let skipped = 0;

  for (const pattern of payload.recurrent_record_patterns) {
    const result = await db.runAsync(
      `INSERT OR IGNORE INTO recurrent_record_patterns
         (id, datetime, timezone, value, title, description, category_name, category_type,
          last_update, recurrent_period, recurrence_id, date_str, tags, end_date,
          custom_interval_value, custom_interval_unit)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pattern.id,
        pattern.datetime,
        pattern.timezone,
        pattern.value,
        pattern.title,
        pattern.description,
        pattern.category_name,
        pattern.category_type,
        pattern.last_update,
        pattern.recurrent_period,
        pattern.recurrence_id,
        pattern.date_str,
        pattern.tags,
        pattern.end_date,
        pattern.custom_interval_value,
        pattern.custom_interval_unit,
      ],
    );
    if (result.changes > 0) added += 1;
    else skipped += 1;
  }

  return { added, skipped };
}

/** Preferences are replaced wholesale. */
async function restoreSettings(
  db: SQLiteDatabase,
  payload: BackupPayload,
): Promise<void> {
  for (const [key, value] of Object.entries(payload.preferences)) {
    await db.runAsync(
      "INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)",
      [key, value],
    );
  }
}

/**
 * Merges a payload into the live database inside one transaction: nothing is
 * deleted, ids are remapped and duplicates are skipped, so a restore is safe
 * to run onto a database that already holds data. Both the stored-row restore
 * and the restore-from-file go through here, so they cannot behave differently.
 */
export async function applyBackupPayload(
  payload: BackupPayload,
): Promise<RestoreSummary> {
  const summary: RestoreSummary = {
    recordsAdded: 0,
    categoriesAdded: 0,
    patternsAdded: 0,
    skipped: 0,
  };

  await transaction(async (db) => {
    const categories = await restoreCategories(db, payload);
    const records = await restoreRecords(db, payload);
    await restoreTags(db, payload, records.recordMap);
    const patterns = await restorePatterns(db, payload);
    await restoreSettings(db, payload);

    summary.categoriesAdded = categories.added;
    summary.recordsAdded = records.added;
    summary.patternsAdded = patterns.added;
    summary.skipped = categories.skipped + records.skipped + patterns.skipped;
  });

  invalidate("records", "categories", "tags", "recurring", "preferences", "backups");
  return summary;
}

/** Restores one of the backups stored in the `backups` table. */
export async function restoreBackup(id: number): Promise<RestoreSummary> {
  const serialised = await queryFirst<{ payload: string }, string>(
    "SELECT payload FROM backups WHERE id = ?",
    [id],
    (row) => row.payload,
  );
  if (serialised === null) throw new Error("Backup not found.");
  return applyBackupPayload(parseBackupPayload(serialised));
}

/**
 * Drops backups older than the retention window. Unlike the reference — which
 * only pruned when encryption happened to be enabled — this always prunes once
 * a period is set.
 */
export async function pruneBackups(
  retention: BackupRetention,
): Promise<number> {
  const days = RETENTION_DAYS[retention];
  if (days === null) return 0;
  const cutoff = daysAgo(days);
  const result = await execute("DELETE FROM backups WHERE created_at < ?", [
    cutoff,
  ]);
  if (result.changes > 0) invalidate("backups");
  return result.changes;
}

const isTrue = (value: string | null): boolean =>
  value === "true" || value === "1" || value === "yes";

function parseRetention(value: string | null): BackupRetention {
  if (value === "weekly" || value === "1") return "weekly";
  if (value === "monthly" || value === "2") return "monthly";
  return "never";
}

async function getNewestBackupTime(): Promise<number | null> {
  return queryFirst<{ created_at: number }, number>(
    "SELECT created_at FROM backups ORDER BY created_at DESC LIMIT 1",
    [],
    (row) => row.created_at,
  );
}

/** True when automatic backup is on and the newest backup is over an hour old. */
export async function shouldCreateAutomaticBackup(): Promise<boolean> {
  const enabled = isTrue(
    await readPreference(BACKUP_PREFERENCE_KEYS.enableAutomaticBackup),
  );
  if (!enabled) return false;
  const newest = await getNewestBackupTime();
  if (newest === null) return true;
  return Date.now() - newest > AUTOMATIC_BACKUP_THRESHOLD_MS;
}

/**
 * The app-start entry point: takes an automatic backup when one is due and
 * prunes expired ones. It swallows every error — a failed backup must never
 * stop the app from opening.
 */
export async function runAutomaticBackupIfDue(): Promise<boolean> {
  try {
    const retention = parseRetention(
      await readPreference(BACKUP_PREFERENCE_KEYS.backupRetentionPeriod),
    );
    await pruneBackups(retention);
    if (!(await shouldCreateAutomaticBackup())) return false;
    await createBackup({ isAuto: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * The "delete all data" action: every data table is emptied. Backups are rows
 * in their own table and deliberately survive.
 */
export async function deleteAllData(): Promise<void> {
  await transaction(async (db) => {
    for (const table of DATA_TABLES)
      await db.runAsync(`DELETE FROM ${table}`, []);
  });
  invalidate("records", "categories", "tags", "recurring", "preferences");
}
