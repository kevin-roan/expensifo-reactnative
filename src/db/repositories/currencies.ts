/**
 * Currency persistence.
 *
 * Three tables plus one preference make up the model:
 * - `enabled_currencies` — the codes the user works with, in display order;
 * - `custom_currencies`  — user-defined codes layered on top of the catalogue;
 * - `currency_rates`     — one ratio per code, "1 <code> = rate <main>";
 * - `preferences.defaultCurrency` — the MAIN currency every ratio refers to.
 *
 * A currency with no row in `currency_rates` simply has no rate: conversion
 * falls back to the behaviour in `src/lib/currency`, never to a guessed number.
 */

import { execute, queryAll, queryFirst, queryValue, transaction } from "@/db/client";
import { invalidateWithCascade } from "@/db/events";
import type { CustomCurrencyRow } from "@/db/rows";
import { currencyName, currencySymbol, findCurrency } from "@/lib/currencyCatalog";

/** Preference key holding the main currency code. */
const MAIN_CURRENCY_KEY = "defaultCurrency";

/** Preference key holding the per-currency decimal-digit overrides (JSON). */
const DECIMAL_DIGITS_KEY = "currencyDecimalDigits";

/** A currency the user has enabled, resolved for display. */
export type EnabledCurrency = {
  /** Upper-case ISO code. */
  code: string;
  name: string;
  symbol: string;
  /** "1 unit of this currency = `rate` main units", or null when unset. */
  rate: number | null;
  /** Per-currency fraction digits, or null to use the global preference. */
  decimalDigits: number | null;
  isCustom: boolean;
  isMain: boolean;
  sortOrder: number;
};

/** Fields collected by the "add custom currency" form. */
export type CustomCurrencyInput = {
  code: string;
  name: string;
  /** Optional; defaults to the code itself, as the reference does. */
  symbol?: string | null;
  decimalDigits?: number | null;
};

/** Thrown when a currency cannot be removed. `reason` drives the message. */
export class CurrencyRemovalError extends Error {
  readonly reason: "main" | "in-use";
  readonly code: string;

  constructor(code: string, reason: "main" | "in-use") {
    super(
      reason === "main"
        ? `${code} is the main currency. Change it first.`
        : `${code} cannot be removed: wallets are using it.`,
    );
    this.name = "CurrencyRemovalError";
    this.reason = reason;
    this.code = code;
  }
}

/** Thrown when a custom currency's code collides with an existing one. */
export class DuplicateCurrencyError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(`${code} already exists.`);
    this.name = "DuplicateCurrencyError";
    this.code = code;
  }
}

const normalise = (code: string): string => code.trim().toUpperCase();

/* ------------------------------------------------------------------ reads */

type EnabledRow = {
  code: string;
  sort_order: number;
  rate: number | null;
  custom_name: string | null;
  custom_symbol: string | null;
  custom_digits: number | null;
};

/**
 * Every enabled currency in display order, with its rate, resolved name and
 * symbol. Custom definitions win over the catalogue; unknown codes fall back to
 * showing the code itself.
 */
export async function getEnabledCurrencies(): Promise<EnabledCurrency[]> {
  const [main, overrides, rows] = await Promise.all([
    getMainCurrency(),
    getDecimalDigitsOverrides(),
    queryAll<EnabledRow, EnabledRow>(
      `SELECT e.code          AS code,
              e.sort_order    AS sort_order,
              r.rate          AS rate,
              c.name          AS custom_name,
              c.symbol        AS custom_symbol,
              c.decimal_digits AS custom_digits
         FROM enabled_currencies e
         LEFT JOIN currency_rates    r ON r.code = e.code
         LEFT JOIN custom_currencies c ON c.code = e.code
        ORDER BY e.sort_order, e.code`,
      [],
      (row) => row,
    ),
  ]);

  return rows.map((row) => {
    const isCustom = row.custom_name !== null;
    const override = overrides[row.code];
    return {
      code: row.code,
      name: row.custom_name ?? currencyName(row.code),
      symbol: row.custom_symbol ?? currencySymbol(row.code),
      rate: row.rate ?? null,
      decimalDigits: override ?? row.custom_digits ?? null,
      isCustom,
      isMain: main === row.code,
      sortOrder: row.sort_order,
    };
  });
}

/** Every user-defined currency, catalogue excluded. */
export function getCustomCurrencies(): Promise<EnabledCurrency[]> {
  return queryAll<CustomCurrencyRow, EnabledCurrency>(
    "SELECT code, name, symbol, decimal_digits FROM custom_currencies ORDER BY code",
    [],
    (row) => ({
      code: row.code,
      name: row.name,
      symbol: row.symbol,
      rate: null,
      decimalDigits: row.decimal_digits,
      isCustom: true,
      isMain: false,
      sortOrder: 0,
    }),
  );
}

/** The main currency code, or null when the user has not chosen one. */
export async function getMainCurrency(): Promise<string | null> {
  const value = await queryValue<string>(
    "SELECT value FROM preferences WHERE key = ?",
    [MAIN_CURRENCY_KEY],
    "",
  );
  return value.length > 0 ? value : null;
}

/**
 * Every stored rate, keyed by plain currency code. Expand it into pair keys
 * with `buildRateTable` from `src/lib/currency` before converting.
 */
export async function getRates(): Promise<Record<string, number>> {
  const rows = await queryAll<{ code: string; rate: number }, [string, number]>(
    "SELECT code, rate FROM currency_rates",
    [],
    (row) => [row.code, row.rate],
  );
  return Object.fromEntries(rows);
}

/**
 * The distinct currencies of the profile's NON-ARCHIVED wallets — the set the
 * conversion-rates screen asks the user to price. Pass no profile to scan every
 * profile's wallets.
 */
export function getWalletCurrenciesInUse(profileId?: number | null): Promise<string[]> {
  const scoped = profileId !== undefined && profileId !== null;
  return queryAll<{ currency: string }, string>(
    `SELECT DISTINCT currency
       FROM wallets
      WHERE is_archived = 0
        AND currency IS NOT NULL
        AND currency <> ''
        ${scoped ? "AND profile_id = ?" : ""}
      ORDER BY currency`,
    scoped ? [profileId] : [],
    (row) => row.currency,
  );
}

/* ----------------------------------------------------------------- writes */

/**
 * Sets the main currency. Every rate is expressed against it, so it must also
 * be part of the enabled list: when absent it is inserted at position 0 with a
 * ratio of 1.
 */
export async function setMainCurrency(code: string): Promise<void> {
  const currency = normalise(code);
  if (!currency) return;

  await transaction(async (db) => {
    await db.runAsync(
      "INSERT INTO preferences (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      [MAIN_CURRENCY_KEY, currency],
    );

    const existing = await db.getFirstAsync<{ code: string }>(
      "SELECT code FROM enabled_currencies WHERE code = ?",
      [currency],
    );
    if (!existing) {
      await db.runAsync("UPDATE enabled_currencies SET sort_order = sort_order + 1", []);
      await db.runAsync(
        "INSERT INTO enabled_currencies (code, sort_order) VALUES (?, 0)",
        [currency],
      );
      await db.runAsync(
        "INSERT INTO currency_rates (code, rate, updated_at) VALUES (?, 1, ?) " +
          "ON CONFLICT(code) DO UPDATE SET rate = excluded.rate, updated_at = excluded.updated_at",
        [currency, Date.now()],
      );
    }
  });

  invalidateWithCascade("currencies");
}

/**
 * Enables a currency, appending it to the list. A non-positive rate is stored
 * as "no rate" (see {@link updateCurrencyRate}); `decimalDigits` of null or
 * undefined clears any per-currency override.
 */
export async function addEnabledCurrency(
  code: string,
  rate: number,
  decimalDigits?: number | null,
): Promise<void> {
  const currency = normalise(code);
  if (!currency) return;

  const nextOrder = await queryValue<number>(
    "SELECT COALESCE(MAX(sort_order) + 1, 0) AS next FROM enabled_currencies",
    [],
    0,
  );

  await execute(
    "INSERT INTO enabled_currencies (code, sort_order) VALUES (?, ?) " +
      "ON CONFLICT(code) DO NOTHING",
    [currency, nextOrder],
  );
  await writeRate(currency, rate);
  await writeDecimalDigitsOverride(currency, decimalDigits ?? null);

  invalidateWithCascade("currencies");
}

/**
 * Stores the ratio of `code` to the main currency. A non-positive or
 * unparseable rate REMOVES the row — the reference treats "cleared" and
 * "invalid" identically, leaving the currency with no conversion at all.
 */
export async function updateCurrencyRate(code: string, rate: number): Promise<void> {
  const currency = normalise(code);
  if (!currency) return;
  await writeRate(currency, rate);
  invalidateWithCascade("currencies");
}

async function writeRate(currency: string, rate: number): Promise<void> {
  if (!Number.isFinite(rate) || rate <= 0) {
    await execute("DELETE FROM currency_rates WHERE code = ?", [currency]);
    return;
  }
  await execute(
    "INSERT INTO currency_rates (code, rate, updated_at) VALUES (?, ?, ?) " +
      "ON CONFLICT(code) DO UPDATE SET rate = excluded.rate, updated_at = excluded.updated_at",
    [currency, rate, Date.now()],
  );
}

/** Sets or clears the per-currency fraction-digit override. */
export async function setCurrencyDecimalDigits(
  code: string,
  decimalDigits: number | null,
): Promise<void> {
  const currency = normalise(code);
  if (!currency) return;
  await writeDecimalDigitsOverride(currency, decimalDigits);
  invalidateWithCascade("currencies");
}

/**
 * Removes a currency from the list. Refused for the main currency (rates would
 * lose their reference point) and for any code a wallet still uses.
 */
export async function removeEnabledCurrency(code: string): Promise<void> {
  const currency = normalise(code);
  if (!currency) return;

  const main = await getMainCurrency();
  if (main === currency) throw new CurrencyRemovalError(currency, "main");

  const walletCount = await queryValue<number>(
    "SELECT COUNT(*) AS count FROM wallets WHERE currency = ?",
    [currency],
    0,
  );
  if (walletCount > 0) throw new CurrencyRemovalError(currency, "in-use");

  await transaction(async (db) => {
    await db.runAsync("DELETE FROM enabled_currencies WHERE code = ?", [currency]);
    await db.runAsync("DELETE FROM currency_rates WHERE code = ?", [currency]);
    await db.runAsync("DELETE FROM custom_currencies WHERE code = ?", [currency]);
  });
  await writeDecimalDigitsOverride(currency, null);

  invalidateWithCascade("currencies");
}

/**
 * Defines a user currency and enables it with a ratio of 1 — the ratio is
 * edited afterwards on its own screen. The code is upper-cased and trimmed, and
 * must not collide with a catalogue or existing custom code.
 */
export async function addCustomCurrency(input: CustomCurrencyInput): Promise<string> {
  const code = normalise(input.code);
  if (!code) throw new DuplicateCurrencyError(code);

  if (findCurrency(code)) throw new DuplicateCurrencyError(code);
  const existing = await queryFirst<{ code: string }, string>(
    "SELECT code FROM custom_currencies WHERE code = ?",
    [code],
    (row) => row.code,
  );
  if (existing) throw new DuplicateCurrencyError(code);

  const name = input.name.trim();
  const symbol = input.symbol?.trim() || code;
  const digits = input.decimalDigits ?? 2;

  const nextOrder = await queryValue<number>(
    "SELECT COALESCE(MAX(sort_order) + 1, 0) AS next FROM enabled_currencies",
    [],
    0,
  );

  await transaction(async (db) => {
    await db.runAsync(
      "INSERT INTO custom_currencies (code, name, symbol, decimal_digits) VALUES (?, ?, ?, ?)",
      [code, name, symbol, digits],
    );
    await db.runAsync(
      "INSERT INTO enabled_currencies (code, sort_order) VALUES (?, ?) ON CONFLICT(code) DO NOTHING",
      [code, nextOrder],
    );
    await db.runAsync(
      "INSERT INTO currency_rates (code, rate, updated_at) VALUES (?, 1, ?) " +
        "ON CONFLICT(code) DO UPDATE SET rate = excluded.rate, updated_at = excluded.updated_at",
      [code, Date.now()],
    );
  });

  invalidateWithCascade("currencies");
  return code;
}

/**
 * Stamps `code` on every wallet that has no currency, across ALL profiles —
 * the offer made right after the main currency is chosen from the wallet-facing
 * picker. Existing record amounts are never converted.
 */
export async function assignMainCurrencyToWalletsWithoutOne(code: string): Promise<void> {
  const currency = normalise(code);
  if (!currency) return;
  await execute("UPDATE wallets SET currency = ? WHERE currency IS NULL OR currency = ''", [
    currency,
  ]);
  invalidateWithCascade("currencies");
}

/* ------------------------------------------------- decimal-digit overrides */

/**
 * Per-currency fraction digits live in one preference row as a JSON map, since
 * catalogue currencies have no table of their own to hang the override on.
 */
async function getDecimalDigitsOverrides(): Promise<Record<string, number>> {
  const raw = await queryValue<string>(
    "SELECT value FROM preferences WHERE key = ?",
    [DECIMAL_DIGITS_KEY],
    "",
  );
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, number> = {};
    for (const [code, digits] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof digits === "number" && Number.isFinite(digits)) out[code] = digits;
    }
    return out;
  } catch {
    return {};
  }
}

async function writeDecimalDigitsOverride(
  currency: string,
  decimalDigits: number | null,
): Promise<void> {
  const overrides = await getDecimalDigitsOverrides();
  if (decimalDigits === null) {
    if (!(currency in overrides)) return;
    delete overrides[currency];
  } else {
    overrides[currency] = decimalDigits;
  }
  await execute(
    "INSERT INTO preferences (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    [DECIMAL_DIGITS_KEY, JSON.stringify(overrides)],
  );
}

/** The per-currency overrides, for the formatting settings object. */
export function getCurrencyDecimalDigits(): Promise<Record<string, number>> {
  return getDecimalDigitsOverrides();
}
