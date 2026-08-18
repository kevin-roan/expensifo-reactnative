/**
 * Physical schema. Ported from the reference application's final migrated
 * shape, collapsed into a single initial migration rather than replaying that
 * app's historical chain.
 *
 * `SCHEMA_VERSION` is the contract with databases already on devices: it must
 * be bumped, with a matching entry in `migrations.ts`, whenever ANY statement
 * below changes. It was not when wallets, profiles and currencies were
 * removed, so an installed app kept the old tables and triggers and never
 * reconciled — version 2 exists to close exactly that gap.
 *
 * Conventions baked into the schema:
 * - Timestamps are integer milliseconds since the Unix epoch, UTC.
 * - `category_type` is 0 = expense, 1 = income.
 * - `records.value` is signed: expenses are stored negative, income positive.
 * - Booleans are INTEGER 0/1.
 */

export const SCHEMA_VERSION = 2;

const CREATE_CATEGORIES = `
  CREATE TABLE IF NOT EXISTS categories (
    name          TEXT    NOT NULL,
    color         TEXT,
    icon          TEXT,
    icon_emoji    TEXT,
    category_type INTEGER NOT NULL,
    last_used     INTEGER,
    record_count  INTEGER NOT NULL DEFAULT 0,
    is_archived   INTEGER NOT NULL DEFAULT 0,
    sort_order    INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (name, category_type)
  );
`;

const CREATE_RECORDS = `
  CREATE TABLE IF NOT EXISTS records (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    datetime           INTEGER NOT NULL,
    timezone           TEXT,
    value              REAL    NOT NULL DEFAULT 0,
    title              TEXT,
    description        TEXT,
    category_name      TEXT,
    category_type      INTEGER,
    recurrence_id      TEXT
  );
`;

const CREATE_RECORDS_TAGS = `
  CREATE TABLE IF NOT EXISTS records_tags (
    record_id INTEGER NOT NULL,
    tag_name  TEXT    NOT NULL,
    PRIMARY KEY (record_id, tag_name)
  );
`;

const CREATE_RECURRENT_PATTERNS = `
  CREATE TABLE IF NOT EXISTS recurrent_record_patterns (
    id                    TEXT PRIMARY KEY,
    datetime              INTEGER NOT NULL,
    timezone              TEXT,
    value                 REAL    NOT NULL DEFAULT 0,
    title                 TEXT,
    description           TEXT,
    category_name         TEXT,
    category_type         INTEGER,
    last_update           INTEGER,
    recurrent_period      INTEGER,
    recurrence_id         TEXT,
    date_str              TEXT,
    tags                  TEXT,
    end_date              INTEGER,
    custom_interval_value INTEGER,
    custom_interval_unit  INTEGER
  );
`;

/** Key/value store for every user preference. */
const CREATE_PREFERENCES = `
  CREATE TABLE IF NOT EXISTS preferences (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;

/**
 * Backups are rows, not files: the app ships without filesystem access, so a
 * backup is its JSON payload stored alongside the data it captures.
 */
const CREATE_BACKUPS = `
  CREATE TABLE IF NOT EXISTS backups (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    created_at INTEGER NOT NULL,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    is_auto    INTEGER NOT NULL DEFAULT 0,
    payload    TEXT    NOT NULL
  );
`;

const CREATE_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_records_datetime      ON records (datetime);
  CREATE INDEX IF NOT EXISTS idx_records_category      ON records (category_name, category_type);
  CREATE INDEX IF NOT EXISTS idx_records_recurrence    ON records (recurrence_id);
  CREATE INDEX IF NOT EXISTS idx_records_tags_tag      ON records_tags (tag_name);
`;

/**
 * Category usage bookkeeping. `record_count` and `last_used` drive the
 * "most used" / "recently used" category orderings, so they are maintained by
 * triggers rather than recomputed on read.
 */
const CREATE_TRIGGERS = `
  DROP TRIGGER IF EXISTS update_category_usage;
  CREATE TRIGGER update_category_usage
  AFTER INSERT ON records
  FOR EACH ROW
  BEGIN
    UPDATE categories
       SET record_count = record_count + 1,
           last_used    = CAST(strftime('%s', 'now') AS INTEGER) * 1000
     WHERE name = NEW.category_name AND category_type = NEW.category_type;
  END;

  DROP TRIGGER IF EXISTS update_category_usage_on_update;
  CREATE TRIGGER update_category_usage_on_update
  AFTER UPDATE ON records
  FOR EACH ROW
  WHEN NEW.category_name IS NOT OLD.category_name
    OR NEW.category_type IS NOT OLD.category_type
  BEGIN
    UPDATE categories
       SET record_count = record_count + 1,
           last_used    = CAST(strftime('%s', 'now') AS INTEGER) * 1000
     WHERE name = NEW.category_name AND category_type = NEW.category_type;

    UPDATE categories
       SET record_count = MAX(record_count - 1, 0)
     WHERE name = OLD.category_name AND category_type = OLD.category_type;
  END;

  DROP TRIGGER IF EXISTS update_category_usage_on_delete;
  CREATE TRIGGER update_category_usage_on_delete
  AFTER DELETE ON records
  FOR EACH ROW
  BEGIN
    UPDATE categories
       SET record_count = MAX(record_count - 1, 0)
     WHERE name = OLD.category_name AND category_type = OLD.category_type;
  END;

  DROP TRIGGER IF EXISTS delete_record_tags;
  CREATE TRIGGER delete_record_tags
  AFTER DELETE ON records
  FOR EACH ROW
  BEGIN
    DELETE FROM records_tags WHERE record_id = OLD.id;
  END;
`;

/**
 * Tables and indexes that belonged to features this app no longer has —
 * wallets, profiles and the multi-currency machinery. They are dropped rather
 * than left in place because a database created by an earlier build still
 * carries them, and a stale `wallets` row is not data anyone can reach.
 */
export const RETIRED_STATEMENTS = [
  "DROP INDEX IF EXISTS idx_records_profile;",
  "DROP INDEX IF EXISTS idx_records_wallet;",
  "DROP INDEX IF EXISTS idx_records_transfer;",
  "DROP INDEX IF EXISTS idx_wallets_profile;",
  "DROP INDEX IF EXISTS idx_patterns_profile;",
  "DROP TABLE IF EXISTS wallets;",
  "DROP TABLE IF EXISTS profiles;",
  "DROP TABLE IF EXISTS custom_currencies;",
  "DROP TABLE IF EXISTS currency_rates;",
  "DROP TABLE IF EXISTS enabled_currencies;",
] as const;

/** Every statement needed to build an empty database, in dependency order. */
export const SCHEMA_STATEMENTS = [
  CREATE_CATEGORIES,
  CREATE_RECORDS,
  CREATE_RECORDS_TAGS,
  CREATE_RECURRENT_PATTERNS,
  CREATE_PREFERENCES,
  CREATE_BACKUPS,
  CREATE_INDEXES,
  CREATE_TRIGGERS,
] as const;

/** Tables wiped by "delete all data" and captured by a backup, in write order. */
export const DATA_TABLES = [
  "categories",
  "records",
  "records_tags",
  "recurrent_record_patterns",
  "preferences",
] as const;

export type DataTable = (typeof DATA_TABLES)[number];
