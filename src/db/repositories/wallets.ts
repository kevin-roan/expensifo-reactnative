import type { SQLiteDatabase } from "expo-sqlite";

import { iconRegistry, type IconName } from "@/components/ui/icons";
import { execute, placeholders, queryAll, queryFirst, toSqlBool, transaction } from "@/db/client";
import { invalidateWithCascade } from "@/db/events";
import type { WalletRow } from "@/db/rows";

/**
 * Wallets (accounts). A wallet's balance is never stored: it is
 * `initial_amount + Σ(signed records on the wallet) + Σ(incoming transfer legs)`,
 * recomputed by every read through `BALANCE_SELECT` so no two screens can
 * disagree about it. `initial_amount` is a hidden correction term — the user
 * types a balance and we solve for it (see `updateWallet`), which lets an
 * account start at an arbitrary figure without inventing records.
 *
 * A transfer is ONE row: `wallet_id` is the source (with a negative `value`)
 * and `transfer_wallet_id` the destination, which is why money arriving has to
 * come from the correlated subquery rather than the join.
 */
export type Wallet = {
  id: number;
  name: string;
  icon: IconName;
  iconEmoji: string | null;
  initialAmount: number;
  balance: number;
  isArchived: boolean;
  isDefault: boolean;
  isPredefined: boolean;
  sortOrder: number;
  currency: string | null;
  profileId: number | null;
};

/** Fields the wallet form collects. `balance` is the figure the user typed. */
export type WalletInput = {
  name: string;
  icon?: IconName;
  iconEmoji?: string | null;
  /** The balance the wallet should read after the save, not `initial_amount`. */
  balance?: number;
  currency?: string | null;
};

export type WalletSortOption = "original" | "byName" | "byAmountAsc" | "byAmountDesc";

/** Thrown when a delete is refused because the wallet is the system default. */
export class DefaultWalletDeleteError extends Error {
  constructor() {
    super("The default wallet cannot be deleted.");
    this.name = "DefaultWalletDeleteError";
  }
}

const FALLBACK_ICON: IconName = "wallet";

/** Tables that carry `wallet_id` / `transfer_wallet_id` and move together. */
const WALLET_REF_TABLES = ["records", "recurrent_record_patterns"] as const;

/**
 * The canonical balance projection. Money leaving is summed naturally by the
 * join; money arriving needs the subquery because the destination only appears
 * as `transfer_wallet_id`. `transfer_value` wins over `value` so a
 * cross-currency transfer credits the destination in its own currency, and the
 * ABS undoes the negative sign the source row stores.
 */
const BALANCE_SELECT = `
  SELECT w.*,
         COALESCE(SUM(r.value), 0)
       + COALESCE((SELECT SUM(ABS(COALESCE(t.transfer_value, t.value)))
                   FROM records t WHERE t.transfer_wallet_id = w.id), 0)
       + w.initial_amount AS balance
  FROM wallets w
  LEFT JOIN records r ON r.wallet_id = w.id
`;

type WalletBalanceRow = WalletRow & { balance: number | null };

function mapWallet(row: WalletBalanceRow): Wallet {
  const icon = row.icon ?? "";
  return {
    id: row.id,
    name: row.name,
    icon: icon in iconRegistry ? (icon as IconName) : FALLBACK_ICON,
    iconEmoji: row.icon_emoji ?? null,
    initialAmount: row.initial_amount ?? 0,
    balance: row.balance ?? row.initial_amount ?? 0,
    isArchived: row.is_archived === 1,
    isDefault: row.is_default === 1,
    isPredefined: row.is_predefined === 1,
    sortOrder: row.sort_order ?? 0,
    currency: row.currency ? row.currency : null,
    profileId: row.profile_id ?? null,
  };
}

/* ------------------------------------------------------------------ reads */

/**
 * Every wallet of a profile, in manual order. Archived wallets are excluded
 * unless asked for — the archived view is the only screen that wants them.
 */
export function getAllWallets(
  profileId: number,
  options: { includeArchived?: boolean } = {},
): Promise<Wallet[]> {
  const archiveFilter = options.includeArchived ? "" : " AND w.is_archived = 0";
  return queryAll<WalletBalanceRow, Wallet>(
    `${BALANCE_SELECT} WHERE w.profile_id = ?${archiveFilter}
     GROUP BY w.id ORDER BY w.sort_order`,
    [profileId],
    mapWallet,
  );
}

/** Looked up by id alone: an archived or foreign wallet still resolves. */
export function getWalletById(id: number): Promise<Wallet | null> {
  return queryFirst<WalletBalanceRow, Wallet>(
    `${BALANCE_SELECT} WHERE w.id = ? GROUP BY w.id`,
    [id],
    mapWallet,
  );
}

/** `IS ?` rather than `= ?` so a NULL profile matches a NULL argument. */
export function getWalletByName(name: string, profileId: number | null): Promise<Wallet | null> {
  return queryFirst<WalletBalanceRow, Wallet>(
    `${BALANCE_SELECT} WHERE w.name = ? AND w.profile_id IS ? GROUP BY w.id`,
    [name, profileId],
    mapWallet,
  );
}

/** The system default. Global, not profile-scoped, and never archive-filtered. */
export function getDefaultWallet(): Promise<Wallet | null> {
  return queryFirst<WalletBalanceRow, Wallet>(
    `${BALANCE_SELECT} WHERE w.is_default = 1 GROUP BY w.id LIMIT 1`,
    [],
    mapWallet,
  );
}

/** The wallet the user pinned for new records. Also global. */
export function getPredefinedWallet(): Promise<Wallet | null> {
  return queryFirst<WalletBalanceRow, Wallet>(
    `${BALANCE_SELECT} WHERE w.is_predefined = 1 GROUP BY w.id LIMIT 1`,
    [],
    mapWallet,
  );
}

/**
 * The wallet a record form should open on.
 *
 * Editing keeps the record's own wallet even when it is archived or belongs to
 * another profile. A new record prefers the pinned wallet, then — only when
 * nothing is pinned — the single active wallet if that is all there is, and
 * falls back to the system default.
 */
export async function getWalletForNewRecord(
  profileId: number,
  existingWalletId?: number | null,
): Promise<Wallet | null> {
  if (existingWalletId !== undefined && existingWalletId !== null) {
    const current = await getWalletById(existingWalletId);
    if (current) return current;
    return (await getPredefinedWallet()) ?? (await getDefaultWallet());
  }

  const predefined = await getPredefinedWallet();
  if (predefined) return predefined;

  const active = await getAllWallets(profileId);
  if (active.length === 1) return active[0];

  return getDefaultWallet();
}

/** Wallet id → its currency code, for the multi-currency totals. */
export async function getWalletCurrencyMap(
  profileId: number,
): Promise<Record<number, string | null>> {
  const rows = await queryAll<{ id: number; currency: string | null }, [number, string | null]>(
    "SELECT id, currency FROM wallets WHERE profile_id = ? ORDER BY sort_order",
    [profileId],
    (row) => [row.id, row.currency ? row.currency : null],
  );
  return Object.fromEntries(rows);
}

/* ----------------------------------------------------------------- writes */

/**
 * New wallets insert at `sort_order = 0`, so a fresh wallet lands at the top
 * of the list until the user reorders. The typed balance becomes the initial
 * amount outright: there are no records yet to correct for.
 */
export async function addWallet(input: WalletInput, profileId: number): Promise<number> {
  const result = await execute(
    `INSERT INTO wallets
       (name, color, icon, icon_emoji, initial_amount, is_archived, is_default,
        is_predefined, sort_order, currency, profile_id)
     VALUES (?, NULL, ?, ?, ?, 0, 0, 0, 0, ?, ?)`,
    [
      input.name.trim(),
      input.iconEmoji ? null : (input.icon ?? FALLBACK_ICON),
      input.iconEmoji ?? null,
      input.balance ?? 0,
      input.currency ? input.currency : null,
      profileId,
    ],
  );
  invalidateWithCascade("wallets");
  return result.lastInsertRowId;
}

/**
 * The form shows the COMPUTED balance, so saving has to solve backwards for
 * the correction term: whatever the records already contribute is subtracted
 * from the figure the user typed. Record values are never touched.
 */
export async function updateWallet(id: number, input: WalletInput): Promise<void> {
  const current = await getWalletById(id);
  if (!current) return;

  const sumOfRecords = current.balance - current.initialAmount;
  const initialAmount =
    input.balance === undefined ? current.initialAmount : input.balance - sumOfRecords;

  await execute(
    `UPDATE wallets
        SET name = ?, icon = ?, icon_emoji = ?, initial_amount = ?, currency = ?
      WHERE id = ?`,
    [
      input.name.trim(),
      input.iconEmoji ? null : (input.icon ?? current.icon),
      input.iconEmoji ?? null,
      initialAmount,
      input.currency ? input.currency : null,
      id,
    ],
  );
  invalidateWithCascade("wallets");
}

/**
 * Soft hide. Records stay put and the balance keeps computing; only archiving
 * triggers a re-election, since an archived wallet must not stay the default
 * or the pinned one. Un-archiving restores the wallet as it was.
 */
export async function archiveWallet(id: number, isArchived: boolean): Promise<void> {
  await transaction(async (db) => {
    const flags = await readFlags(db, id);
    await db.runAsync("UPDATE wallets SET is_archived = ? WHERE id = ?", [
      toSqlBool(isArchived),
      id,
    ]);
    if (isArchived && flags.isDefault) await electDefault(db);
    if (isArchived && flags.isPredefined) await electPredefined(db);
  });
  invalidateWithCascade("wallets");
}

/**
 * Deletes the wallet with everything that points at it, in one transaction:
 * its own records and patterns, the transfers arriving from other wallets, and
 * finally any records generated by the deleted patterns whose `wallet_id` no
 * longer matches (historically these could be NULL).
 */
export async function deleteWalletAndRecords(id: number): Promise<void> {
  const flags = await queryFirst<{ is_default: number; is_predefined: number }, WalletFlags>(
    "SELECT is_default, is_predefined FROM wallets WHERE id = ?",
    [id],
    (row) => ({ isDefault: row.is_default === 1, isPredefined: row.is_predefined === 1 }),
  );
  if (!flags) return;
  if (flags.isDefault) throw new DefaultWalletDeleteError();

  await transaction(async (db) => {
    const patterns = await db.getAllAsync<{ id: string }>(
      "SELECT id FROM recurrent_record_patterns WHERE wallet_id = ?",
      [id],
    );

    for (const table of WALLET_REF_TABLES) {
      await db.runAsync(`DELETE FROM ${table} WHERE wallet_id = ?`, [id]);
      await db.runAsync(`DELETE FROM ${table} WHERE transfer_wallet_id = ?`, [id]);
    }
    await db.runAsync("DELETE FROM wallets WHERE id = ?", [id]);

    if (patterns.length > 0) {
      await db.runAsync(
        `DELETE FROM records WHERE recurrence_id IN (${placeholders(patterns.length)})`,
        patterns.map((pattern) => pattern.id),
      );
    }

    if (flags.isDefault) await electDefault(db);
    if (flags.isPredefined) await electPredefined(db);
  });
  invalidateWithCascade("records");
  invalidateWithCascade("wallets");
}

/**
 * Repoints every reference from one wallet to another. Transfers between the
 * two would collapse into self-transfers, so they are destroyed in both
 * directions first. Amounts move verbatim — no currency conversion.
 */
export async function moveRecordsToWallet(fromId: number, toId: number): Promise<void> {
  await transaction(async (db) => {
    for (const table of WALLET_REF_TABLES) {
      await db.runAsync(`DELETE FROM ${table} WHERE wallet_id = ? AND transfer_wallet_id = ?`, [
        fromId,
        toId,
      ]);
      await db.runAsync(`DELETE FROM ${table} WHERE wallet_id = ? AND transfer_wallet_id = ?`, [
        toId,
        fromId,
      ]);
      await db.runAsync(`UPDATE ${table} SET wallet_id = ? WHERE wallet_id = ?`, [toId, fromId]);
      await db.runAsync(
        `UPDATE ${table} SET transfer_wallet_id = ? WHERE transfer_wallet_id = ?`,
        [toId, fromId],
      );
    }
  });
  invalidateWithCascade("records");
  invalidateWithCascade("wallets");
}

/** Pins the wallet new records open on. Only one wallet may hold the flag. */
export async function setPredefinedWallet(id: number): Promise<void> {
  await transaction(async (db) => {
    await db.runAsync("UPDATE wallets SET is_predefined = 0", []);
    await db.runAsync("UPDATE wallets SET is_predefined = 1 WHERE id = ?", [id]);
  });
  invalidateWithCascade("wallets");
}

/** Moves the system default flag, which is app-wide rather than per profile. */
export async function setDefaultWallet(id: number): Promise<void> {
  await transaction(async (db) => {
    await db.runAsync("UPDATE wallets SET is_default = 0", []);
    await db.runAsync("UPDATE wallets SET is_default = 1 WHERE id = ?", [id]);
  });
  invalidateWithCascade("wallets");
}

/** Writes the pending drag order as a dense 0..n-1 sequence. */
export async function reorderWallets(orderedIds: readonly number[]): Promise<void> {
  if (orderedIds.length === 0) return;
  await transaction(async (db) => {
    for (const [index, id] of orderedIds.entries()) {
      await db.runAsync("UPDATE wallets SET sort_order = ? WHERE id = ?", [index, id]);
    }
  });
  invalidateWithCascade("wallets");
}

/**
 * Multi-select bulk move from a record list. Deliberately no transfer
 * handling: it rewrites `wallet_id` and nothing else.
 */
export async function updateRecordWalletInBatch(
  recordIds: readonly number[],
  walletId: number | null,
): Promise<void> {
  if (recordIds.length === 0) return;
  await execute(
    `UPDATE records SET wallet_id = ? WHERE id IN (${placeholders(recordIds.length)})`,
    [walletId, ...recordIds],
  );
  invalidateWithCascade("records");
  invalidateWithCascade("wallets");
}

/* ------------------------------------------------------------- elections */

type WalletFlags = { isDefault: boolean; isPredefined: boolean };

async function readFlags(db: SQLiteDatabase, id: number): Promise<WalletFlags> {
  const row = await db.getFirstAsync<{ is_default: number; is_predefined: number }>(
    "SELECT is_default, is_predefined FROM wallets WHERE id = ?",
    [id],
  );
  return { isDefault: row?.is_default === 1, isPredefined: row?.is_predefined === 1 };
}

async function firstActiveWalletId(db: SQLiteDatabase): Promise<number | null> {
  const row = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM wallets WHERE is_archived = 0 ORDER BY sort_order LIMIT 1",
  );
  return row?.id ?? null;
}

/**
 * Re-points the system default at the first active wallet. If every wallet is
 * archived nothing moves, so the flag keeps pointing at the archived one and
 * new records still have somewhere to go.
 */
async function electDefault(db: SQLiteDatabase): Promise<void> {
  const nextId = await firstActiveWalletId(db);
  if (nextId === null) return;
  await db.runAsync("UPDATE wallets SET is_default = 0", []);
  await db.runAsync("UPDATE wallets SET is_default = 1 WHERE id = ?", [nextId]);
}

/** Promotes a replacement only when no wallet is pinned any more. */
async function electPredefined(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM wallets WHERE is_predefined = 1",
  );
  if (existing) return;
  const nextId = await firstActiveWalletId(db);
  if (nextId === null) return;
  await db.runAsync("UPDATE wallets SET is_predefined = 1 WHERE id = ?", [nextId]);
}

export async function ensureDefaultWallet(): Promise<void> {
  await transaction(electDefault);
  invalidateWithCascade("wallets");
}

export async function ensurePredefinedWallet(): Promise<void> {
  await transaction(electPredefined);
  invalidateWithCascade("wallets");
}

/* ------------------------------------------------------------- in-memory */

/**
 * Applied after archive and filter selection, never in SQL — the list screen
 * sorts what it is already showing. The amount sorts compare raw balances with
 * no currency conversion, so wallets in different currencies rank by their
 * nominal figure. `original` is the `sort_order` the query already returned.
 */
export function sortWallets(wallets: readonly Wallet[], option: WalletSortOption): Wallet[] {
  const sorted = [...wallets];
  switch (option) {
    case "byName":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "byAmountAsc":
      return sorted.sort((a, b) => a.balance - b.balance);
    case "byAmountDesc":
      return sorted.sort((a, b) => b.balance - a.balance);
    case "original":
    default:
      return sorted;
  }
}
