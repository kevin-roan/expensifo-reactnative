import * as SQLite from "expo-sqlite";

import { runMigrations } from "./migrations";
import { seedIfEmpty } from "./seed";

export const DATABASE_NAME = "app.db";

let database: SQLite.SQLiteDatabase | null = null;
let opening: Promise<SQLite.SQLiteDatabase> | null = null;

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await db.execAsync("PRAGMA journal_mode = WAL;");
  await db.execAsync("PRAGMA foreign_keys = ON;");
  await runMigrations(db);
  await seedIfEmpty(db);
  database = db;
  return db;
}

/**
 * The single database handle. Opening is idempotent and concurrent callers
 * share one in-flight open, so screens can call this without coordinating.
 */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (database) return Promise.resolve(database);
  if (!opening) {
    opening = open().catch((error) => {
      opening = null;
      throw error;
    });
  }
  return opening;
}

/** Closes and forgets the handle. Used by restore, which replaces the file. */
export async function closeDatabase(): Promise<void> {
  const db = database;
  database = null;
  opening = null;
  if (db) await db.closeAsync();
}

/** Rows matching the query, mapped through `map`. */
export async function queryAll<Row, T>(
  sql: string,
  params: SQLite.SQLiteBindParams,
  map: (row: Row) => T,
): Promise<T[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>(sql, params);
  return rows.map(map);
}

/** The first row, or null. */
export async function queryFirst<Row, T>(
  sql: string,
  params: SQLite.SQLiteBindParams,
  map: (row: Row) => T,
): Promise<T | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Row>(sql, params);
  return row ? map(row) : null;
}

/** A single scalar aggregate (COUNT, SUM…), with `fallback` when NULL. */
export async function queryValue<T>(
  sql: string,
  params: SQLite.SQLiteBindParams,
  fallback: T,
): Promise<T> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Record<string, T | null>>(sql, params);
  if (!row) return fallback;
  const value = Object.values(row)[0];
  return value === null || value === undefined ? fallback : value;
}

/** Executes a write and returns the insert id / changed row count. */
export async function execute(
  sql: string,
  params: SQLite.SQLiteBindParams = [],
): Promise<SQLite.SQLiteRunResult> {
  const db = await getDatabase();
  return db.runAsync(sql, params);
}

/** Runs `task` inside a transaction, rolling back if it throws. */
export async function transaction(
  task: (db: SQLite.SQLiteDatabase) => Promise<void>,
): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(() => task(db));
}

/** `?, ?, ?` for an IN clause of `count` values. */
export function placeholders(count: number): string {
  return new Array(count).fill("?").join(", ");
}

/** SQLite has no boolean type — these keep the 0/1 conversion in one place. */
export const toSqlBool = (value: boolean): number => (value ? 1 : 0);
export const fromSqlBool = (value: number | null | undefined): boolean => value === 1;
