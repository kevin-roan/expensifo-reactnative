import type { SQLiteDatabase } from "expo-sqlite";

import { RETIRED_STATEMENTS, SCHEMA_STATEMENTS, SCHEMA_VERSION } from "./schema";

/**
 * Forward-only migrations keyed by the schema version they produce.
 * Version 1 is the initial schema; later versions add an entry here and bump
 * SCHEMA_VERSION. A migration must be safe to re-run.
 *
 * A new PREFERENCE never needs one: `preferences` is a key/value table and the
 * catalogue in `repositories/preferences.ts` resolves a missing row to the
 * declared default, so an existing database picks the new key up on read.
 */
const migrations: Record<number, (db: SQLiteDatabase) => Promise<void>> = {
  1: async (db) => {
    for (const statement of SCHEMA_STATEMENTS) {
      await db.execAsync(statement);
    }
  },
  /**
   * Reconciles a database created by the build that still had wallets,
   * profiles and currencies.
   *
   * Every `SCHEMA_STATEMENTS` entry is idempotent — `CREATE … IF NOT EXISTS`,
   * and the trigger block drops each trigger before recreating it — so
   * re-running the whole schema is how a database of ANY earlier shape is
   * brought up to the current one: missing tables and indexes appear, and the
   * triggers are rewritten to the definitions this build expects. The retired
   * tables are then dropped. Columns the old `records` and
   * `recurrent_record_patterns` tables carry (`wallet_id`, `profile_id` …) are
   * left alone: they are all nullable, so they cost a few bytes and nothing
   * else, and rebuilding those two tables to shed them would put every record
   * the user owns at risk for no gain.
   */
  2: async (db) => {
    for (const statement of SCHEMA_STATEMENTS) {
      await db.execAsync(statement);
    }
    for (const statement of RETIRED_STATEMENTS) {
      await db.execAsync(statement);
    }
  },
};

async function getVersion(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
  return row?.user_version ?? 0;
}

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  let version = await getVersion(db);
  if (version >= SCHEMA_VERSION) return;

  while (version < SCHEMA_VERSION) {
    const next = version + 1;
    const migrate = migrations[next];
    if (!migrate) {
      throw new Error(`Missing migration for schema version ${next}`);
    }
    await migrate(db);
    // PRAGMA does not accept bound parameters.
    await db.execAsync(`PRAGMA user_version = ${next}`);
    version = next;
  }
}
