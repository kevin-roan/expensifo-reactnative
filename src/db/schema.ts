/**
 * Physical schema. Ported from the reference application's final migrated
 * shape, collapsed into a single initial migration — this app has no legacy
 * databases in the field, so the historical migration chain is not replayed.
 *
 * Conventions baked into the schema:
 * - Timestamps are integer milliseconds since the Unix epoch, UTC.
 * - `category_type` is 0 = expense, 1 = income.
 * - `records.value` is signed: expenses are stored negative, income positive.
 * - Booleans are INTEGER 0/1.
 * - A transfer is ONE row: `wallet_id` is the source, `transfer_wallet_id` the
 *   destination, `value` the (negative) amount leaving the source and
 *   `transfer_value` the (positive) amount arriving at the destination.
 */

export const SCHEMA_VERSION = 1;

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
    recurrence_id      TEXT,
    wallet_id          INTEGER,
    transfer_wallet_id INTEGER,
    transfer_value     REAL,
    profile_id         INTEGER
  );
`;

const CREATE_WALLETS = `
  CREATE TABLE IF NOT EXISTS wallets (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT    NOT NULL,
    color          TEXT,
    icon           TEXT,
    icon_emoji     TEXT,
    initial_amount REAL    NOT NULL DEFAULT 0,
    is_archived    INTEGER NOT NULL DEFAULT 0,
    is_default     INTEGER NOT NULL DEFAULT 0,
    is_predefined  INTEGER NOT NULL DEFAULT 0,
    sort_order     INTEGER NOT NULL DEFAULT 0,
    currency       TEXT,
    profile_id     INTEGER
  );
`;

const CREATE_RECORDS_TAGS = `
  CREATE TABLE IF NOT EXISTS records_tags (
    record_id INTEGER NOT NULL,
    tag_name  TEXT    NOT NULL,
    PRIMARY KEY (record_id, tag_name)
  );
`;

const CREATE_PROFILES = `
  CREATE TABLE IF NOT EXISTS profiles (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    color      TEXT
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
    wallet_id             INTEGER,
    transfer_wallet_id    INTEGER,
    transfer_value        REAL,
    profile_id            INTEGER,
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

/** User-defined currencies, on top of the built-in list. */
const CREATE_CUSTOM_CURRENCIES = `
  CREATE TABLE IF NOT EXISTS custom_currencies (
    code           TEXT PRIMARY KEY,
    name           TEXT    NOT NULL,
    symbol         TEXT    NOT NULL,
    decimal_digits INTEGER NOT NULL DEFAULT 2
  );
`;

/** Manual conversion rates, expressed as: 1 unit of `code` = `rate` main units. */
const CREATE_CURRENCY_RATES = `
  CREATE TABLE IF NOT EXISTS currency_rates (
    code       TEXT PRIMARY KEY,
    rate       REAL NOT NULL,
    updated_at INTEGER
  );
`;

/** Currencies the user has enabled, in display order. */
const CREATE_ENABLED_CURRENCIES = `
  CREATE TABLE IF NOT EXISTS enabled_currencies (
    code       TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL DEFAULT 0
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
  CREATE INDEX IF NOT EXISTS idx_records_profile       ON records (profile_id, datetime);
  CREATE INDEX IF NOT EXISTS idx_records_wallet        ON records (wallet_id);
  CREATE INDEX IF NOT EXISTS idx_records_transfer      ON records (transfer_wallet_id);
  CREATE INDEX IF NOT EXISTS idx_records_category      ON records (category_name, category_type);
  CREATE INDEX IF NOT EXISTS idx_records_recurrence    ON records (recurrence_id);
  CREATE INDEX IF NOT EXISTS idx_records_tags_tag      ON records_tags (tag_name);
  CREATE INDEX IF NOT EXISTS idx_wallets_profile       ON wallets (profile_id, sort_order);
  CREATE INDEX IF NOT EXISTS idx_patterns_profile      ON recurrent_record_patterns (profile_id);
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

/** Every statement needed to build an empty database, in dependency order. */
export const SCHEMA_STATEMENTS = [
  CREATE_CATEGORIES,
  CREATE_RECORDS,
  CREATE_WALLETS,
  CREATE_RECORDS_TAGS,
  CREATE_PROFILES,
  CREATE_RECURRENT_PATTERNS,
  CREATE_PREFERENCES,
  CREATE_CUSTOM_CURRENCIES,
  CREATE_CURRENCY_RATES,
  CREATE_ENABLED_CURRENCIES,
  CREATE_BACKUPS,
  CREATE_INDEXES,
  CREATE_TRIGGERS,
] as const;

/** Tables wiped by "delete all data" and captured by a backup, in write order. */
export const DATA_TABLES = [
  "profiles",
  "wallets",
  "categories",
  "records",
  "records_tags",
  "recurrent_record_patterns",
  "custom_currencies",
  "currency_rates",
  "enabled_currencies",
  "preferences",
] as const;

export type DataTable = (typeof DATA_TABLES)[number];
