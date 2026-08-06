import type { SQLiteDatabase } from "expo-sqlite";

import { SCHEMA_STATEMENTS, SCHEMA_VERSION } from "./schema";

/**
 * Forward-only migrations keyed by the schema version they produce.
 * Version 1 is the initial schema; later versions add an entry here and bump
 * SCHEMA_VERSION. A migration must be safe to re-run.
 *
 * A new PREFERENCE never needs one: `preferences` is a key/value table and the
 * catalogue in `repositories/preferences.ts` resolves a missing row to the
 * declared default, so an existing database picks the new key up on read. That
 * is how `onboardingCompleted` arrives — absent means "not onboarded yet",
 * which is the right answer for a database that predates the flow.
 */
const migrations: Record<number, (db: SQLiteDatabase) => Promise<void>> = {
  1: async (db) => {
    for (const statement of SCHEMA_STATEMENTS) {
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
