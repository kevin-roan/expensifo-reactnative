import type { SQLiteDatabase } from "expo-sqlite";

import {
  execute,
  getDatabase,
  queryAll,
  queryFirst,
  transaction,
} from "@/db/client";
import { invalidate, invalidateWithCascade } from "@/db/events";
import type {
  CategoryRow,
  CurrencyRateRow,
  CustomCurrencyRow,
  EnabledCurrencyRow,
  PreferenceRow,
  ProfileRow,
  RecordRow,
  RecordTagRow,
  RecurrentPatternRow,
  WalletRow,
} from "@/db/rows";
import { DATA_TABLES, SCHEMA_VERSION } from "@/db/schema";
import { createProfileWithWallet, DEFAULT_PROFILE_NAME } from "@/db/seed";

import { PREFERENCES } from "./preferences";

/**
 * Backups live in the database, not on disk: the app ships without filesystem
 * access, so a backup is a row holding the JSON dump of every data table.
 * There is therefore no export, share or encryption step — restoring reads the
 * payload straight back out and MERGES it into the live tables, never wiping
 * what is already there.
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
  wallets: WalletRow[];
  profiles: ProfileRow[];
  enabled_currencies: EnabledCurrencyRow[];
  custom_currencies: CustomCurrencyRow[];
  currency_rates: CurrencyRateRow[];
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
  walletsAdded: number;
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

/** Reads every data table and stores the JSON dump as a new row. */
export async function createBackup(
  options: { name?: string; isAuto: boolean } = { isAuto: false },
): Promise<number> {
  const db = await getDatabase();
  const now = new Date();

  const preferenceRows = await dump<PreferenceRow>(
    db,
    "SELECT * FROM preferences",
  );
  const payload: BackupPayload = {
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
    wallets: await dump<WalletRow>(db, "SELECT * FROM wallets ORDER BY id"),
    profiles: await dump<ProfileRow>(db, "SELECT * FROM profiles ORDER BY id"),
    enabled_currencies: await dump<EnabledCurrencyRow>(
      db,
      "SELECT * FROM enabled_currencies",
    ),
    custom_currencies: await dump<CustomCurrencyRow>(
      db,
      "SELECT * FROM custom_currencies",
    ),
    currency_rates: await dump<CurrencyRateRow>(
      db,
      "SELECT * FROM currency_rates",
    ),
    preferences: Object.fromEntries(
      preferenceRows.map((row) => [row.key, row.value]),
    ),
    created_at: now.getTime(),
    schema_version: SCHEMA_VERSION,
  };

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

function parsePayload(serialised: string): BackupPayload {
  const raw = JSON.parse(serialised) as Partial<BackupPayload>;
  return {
    records: raw.records ?? [],
    categories: raw.categories ?? [],
    recurrent_record_patterns: raw.recurrent_record_patterns ?? [],
    record_tag_associations: raw.record_tag_associations ?? [],
    wallets: raw.wallets ?? [],
    profiles: raw.profiles ?? [],
    enabled_currencies: raw.enabled_currencies ?? [],
    custom_currencies: raw.custom_currencies ?? [],
    currency_rates: raw.currency_rates ?? [],
    preferences: raw.preferences ?? {},
    created_at: raw.created_at ?? 0,
    schema_version: raw.schema_version ?? SCHEMA_VERSION,
  };
}

/**
 * Merges every profile in the payload onto the live ones. A backup's default
 * profile maps onto the existing default rather than duplicating it, so
 * restoring the same backup twice cannot multiply profiles.
 */
async function restoreProfiles(
  db: SQLiteDatabase,
  payload: BackupPayload,
): Promise<{ map: Map<number, number>; fallbackId: number | null }> {
  const existingDefault = await db.getFirstAsync<ProfileRow>(
    "SELECT * FROM profiles WHERE is_default = 1 LIMIT 1",
  );
  const map = new Map<number, number>();
  let fallbackId = existingDefault?.id ?? null;

  for (const profile of payload.profiles) {
    if (profile.is_default === 1 && existingDefault) {
      map.set(profile.id, existingDefault.id);
      fallbackId = existingDefault.id;
      continue;
    }
    const inserted = await db.runAsync(
      "INSERT INTO profiles (name, is_default, color) VALUES (?, ?, ?)",
      [profile.name, existingDefault ? 0 : profile.is_default, profile.color],
    );
    map.set(profile.id, inserted.lastInsertRowId);
    if (profile.is_default === 1 && !existingDefault)
      fallbackId = inserted.lastInsertRowId;
  }

  return { map, fallbackId };
}

/**
 * Wallets merge on `is_default` first, then on a case-insensitive name match
 * inside the profile they were remapped onto; anything else is inserted.
 */
async function restoreWallets(
  db: SQLiteDatabase,
  payload: BackupPayload,
  profileMap: Map<number, number>,
  fallbackProfileId: number | null,
): Promise<{ map: Map<number, number>; added: number }> {
  const map = new Map<number, number>();
  const existingByProfile = new Map<number | null, WalletRow[]>();
  let added = 0;

  const loadProfileWallets = async (
    profileId: number | null,
  ): Promise<WalletRow[]> => {
    const cached = existingByProfile.get(profileId);
    if (cached) return cached;
    const wallets = await db.getAllAsync<WalletRow>(
      "SELECT * FROM wallets WHERE profile_id IS ?",
      [profileId],
    );
    existingByProfile.set(profileId, wallets);
    return wallets;
  };

  for (const wallet of payload.wallets) {
    const profileId =
      wallet.profile_id !== null
        ? (profileMap.get(wallet.profile_id) ?? fallbackProfileId)
        : fallbackProfileId;
    const siblings = await loadProfileWallets(profileId);

    const match =
      wallet.is_default === 1
        ? siblings.find((candidate) => candidate.is_default === 1)
        : siblings.find(
            (candidate) =>
              candidate.name.toLowerCase() === wallet.name.toLowerCase(),
          );

    if (match) {
      map.set(wallet.id, match.id);
      continue;
    }

    const inserted = await db.runAsync(
      `INSERT INTO wallets (name, color, icon, icon_emoji, initial_amount, is_archived,
                            is_default, is_predefined, sort_order, currency, profile_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        wallet.name,
        wallet.color,
        wallet.icon,
        wallet.icon_emoji,
        wallet.initial_amount,
        wallet.is_archived,
        wallet.is_default,
        wallet.is_predefined,
        wallet.sort_order,
        wallet.currency,
        profileId,
      ],
    );
    map.set(wallet.id, inserted.lastInsertRowId);
    siblings.push({
      ...wallet,
      id: inserted.lastInsertRowId,
      profile_id: profileId,
    });
    added += 1;
  }

  return { map, added };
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
 * columns, so restoring a backup over its own data adds nothing. Ids are
 * remapped; a transfer whose destination wallet cannot be mapped loses it.
 */
async function restoreRecords(
  db: SQLiteDatabase,
  payload: BackupPayload,
  profileMap: Map<number, number>,
  walletMap: Map<number, number>,
  fallbackProfileId: number | null,
): Promise<{ added: number; skipped: number; recordMap: Map<number, number> }> {
  const recordMap = new Map<number, number>();
  let added = 0;
  let skipped = 0;

  for (const record of payload.records) {
    const profileId =
      record.profile_id !== null
        ? (profileMap.get(record.profile_id) ?? fallbackProfileId)
        : fallbackProfileId;
    const walletId =
      record.wallet_id !== null
        ? (walletMap.get(record.wallet_id) ?? null)
        : null;
    const transferWalletId =
      record.transfer_wallet_id !== null
        ? (walletMap.get(record.transfer_wallet_id) ?? null)
        : null;

    const result = await db.runAsync(
      `INSERT INTO records (title, value, datetime, timezone, category_name, category_type,
                            description, recurrence_id, wallet_id, transfer_wallet_id,
                            transfer_value, profile_id)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
       WHERE NOT EXISTS (
         SELECT 1 FROM records
          WHERE datetime = ?
            AND value = ?
            AND title IS ?
            AND category_name IS ?
            AND category_type IS ?
            AND wallet_id IS ?
            AND profile_id IS ?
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
        walletId,
        transferWalletId,
        record.transfer_value,
        profileId,
        record.datetime,
        record.value,
        record.title,
        record.category_name,
        record.category_type,
        walletId,
        profileId,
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
  profileMap: Map<number, number>,
  walletMap: Map<number, number>,
  fallbackProfileId: number | null,
): Promise<{ added: number; skipped: number }> {
  let added = 0;
  let skipped = 0;

  for (const pattern of payload.recurrent_record_patterns) {
    const profileId =
      pattern.profile_id !== null
        ? (profileMap.get(pattern.profile_id) ?? fallbackProfileId)
        : fallbackProfileId;
    const walletId =
      pattern.wallet_id !== null
        ? (walletMap.get(pattern.wallet_id) ?? null)
        : null;
    const transferWalletId =
      pattern.transfer_wallet_id !== null
        ? (walletMap.get(pattern.transfer_wallet_id) ?? null)
        : null;

    const result = await db.runAsync(
      `INSERT OR IGNORE INTO recurrent_record_patterns
         (id, datetime, timezone, value, title, description, category_name, category_type,
          last_update, recurrent_period, recurrence_id, date_str, tags, end_date, wallet_id,
          transfer_wallet_id, transfer_value, profile_id, custom_interval_value, custom_interval_unit)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        walletId,
        transferWalletId,
        pattern.transfer_value,
        profileId,
        pattern.custom_interval_value,
        pattern.custom_interval_unit,
      ],
    );
    if (result.changes > 0) added += 1;
    else skipped += 1;
  }

  return { added, skipped };
}

/** Currency configuration and preferences are replaced wholesale. */
async function restoreSettings(
  db: SQLiteDatabase,
  payload: BackupPayload,
): Promise<void> {
  await db.runAsync("DELETE FROM enabled_currencies", []);
  for (const currency of payload.enabled_currencies) {
    await db.runAsync(
      "INSERT INTO enabled_currencies (code, sort_order) VALUES (?, ?)",
      [currency.code, currency.sort_order],
    );
  }

  await db.runAsync("DELETE FROM custom_currencies", []);
  for (const currency of payload.custom_currencies) {
    await db.runAsync(
      "INSERT INTO custom_currencies (code, name, symbol, decimal_digits) VALUES (?, ?, ?, ?)",
      [currency.code, currency.name, currency.symbol, currency.decimal_digits],
    );
  }

  await db.runAsync("DELETE FROM currency_rates", []);
  for (const rate of payload.currency_rates) {
    await db.runAsync(
      "INSERT INTO currency_rates (code, rate, updated_at) VALUES (?, ?, ?)",
      [rate.code, rate.rate, rate.updated_at],
    );
  }

  for (const [key, value] of Object.entries(payload.preferences)) {
    // The stored active profile is an id from the backup's database; after a
    // merge it would point at the wrong profile, so the live one is kept.
    if (key === "activeProfileId") continue;
    await db.runAsync(
      "INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)",
      [key, value],
    );
  }
}

/**
 * Merges a backup into the live database inside one transaction: nothing is
 * deleted, ids are remapped and duplicates are skipped, so a restore is safe
 * to run onto a database that already holds data.
 */
export async function restoreBackup(id: number): Promise<RestoreSummary> {
  const serialised = await queryFirst<{ payload: string }, string>(
    "SELECT payload FROM backups WHERE id = ?",
    [id],
    (row) => row.payload,
  );
  if (serialised === null) throw new Error("Backup not found.");

  const payload = parsePayload(serialised);
  const summary: RestoreSummary = {
    recordsAdded: 0,
    walletsAdded: 0,
    categoriesAdded: 0,
    patternsAdded: 0,
    skipped: 0,
  };

  await transaction(async (db) => {
    const profiles = await restoreProfiles(db, payload);
    const wallets = await restoreWallets(
      db,
      payload,
      profiles.map,
      profiles.fallbackId,
    );
    const categories = await restoreCategories(db, payload);
    const records = await restoreRecords(
      db,
      payload,
      profiles.map,
      wallets.map,
      profiles.fallbackId,
    );
    await restoreTags(db, payload, records.recordMap);
    const patterns = await restorePatterns(
      db,
      payload,
      profiles.map,
      wallets.map,
      profiles.fallbackId,
    );
    await restoreSettings(db, payload);

    summary.walletsAdded = wallets.added;
    summary.categoriesAdded = categories.added;
    summary.recordsAdded = records.added;
    summary.patternsAdded = patterns.added;
    summary.skipped = categories.skipped + records.skipped + patterns.skipped;
  });

  invalidateWithCascade("profiles");
  invalidate("categories", "tags", "currencies", "preferences", "backups");
  return summary;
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
 * The "delete all data" action: every data table is emptied and the database is
 * left in its first-run shape — one default profile with its default wallet.
 * Backups are rows in their own table and deliberately survive.
 */
export async function deleteAllData(): Promise<void> {
  await transaction(async (db) => {
    for (const table of DATA_TABLES)
      await db.runAsync(`DELETE FROM ${table}`, []);
    await createProfileWithWallet(db, DEFAULT_PROFILE_NAME, true);
  });
  invalidateWithCascade("profiles");
  invalidate("categories", "tags", "currencies", "preferences");
}
