import type { Wallet } from "@/db/repositories/wallets";
import {
  buildCurrencyBreakdown,
  buildRateTable,
  computeConvertedTotal,
  type CurrencyAmount,
} from "@/lib/currency";
import { formatAmount, formatCurrency, type FormatSettings } from "@/lib/format";

import type { BreakdownRow, WalletListItem, WalletTotals } from "../types";

export const NO_CURRENCY_LABEL = "No currency";
export const ALL_ACCOUNTS_LABEL = "All accounts";

/** A wallet's own balance: its currency, or the plain locale number. */
export function balanceLabel(
  amount: number,
  currency: string | null,
  settings: FormatSettings,
): string {
  return currency
    ? formatCurrency(amount, currency, settings)
    : formatAmount(amount, settings);
}

export function toListItems(
  wallets: readonly Wallet[],
  settings: FormatSettings,
): WalletListItem[] {
  return wallets.map((wallet) => ({
    id: wallet.id,
    name: wallet.name,
    icon: wallet.icon,
    iconEmoji: wallet.iconEmoji,
    balanceLabel: balanceLabel(wallet.balance, wallet.currency, settings),
    isPredefined: wallet.isPredefined,
    isArchived: wallet.isArchived,
  }));
}

const toPairs = (wallets: readonly Wallet[]): CurrencyAmount[] =>
  wallets.map((wallet) => ({ currency: wallet.currency, amount: wallet.balance }));

/**
 * Whether tapping the total may expand it.
 *
 * Only worth showing once a main currency exists AND the wallets actually
 * disagree: several currencies, a single currency that is not the main one, or
 * a mix of currency-bearing and currency-less wallets.
 */
function canExpand(wallets: readonly Wallet[], main: string | null): boolean {
  if (wallets.length === 0 || !main) return false;
  const codes = new Set(wallets.map((w) => w.currency).filter((c): c is string => Boolean(c)));
  if (codes.size > 1) return true;
  if (codes.size === 1 && !codes.has(main)) return true;
  return codes.size > 0 && wallets.some((wallet) => !wallet.currency);
}

/** The header label: no filter, one wallet, or a count. */
function headerLabel(wallets: readonly Wallet[], filtered: boolean): string {
  if (!filtered) return ALL_ACCOUNTS_LABEL;
  if (wallets.length === 1) return wallets[0].name;
  return `${wallets.length} Wallets`;
}

/**
 * The tab header: the (possibly converted) grand total, plus the per-currency
 * rows behind it. Conversion is deliberately lossy — see `@/lib/currency`.
 */
export function buildTotals(
  wallets: readonly Wallet[],
  filtered: boolean,
  mainCurrency: string | null,
  rates: Record<string, number>,
  settings: FormatSettings,
): WalletTotals {
  const pairs = toPairs(wallets);
  const rateTable = buildRateTable(rates, mainCurrency);
  const total = computeConvertedTotal(pairs, mainCurrency, rateTable);

  const rows: BreakdownRow[] = buildCurrencyBreakdown(pairs)
    .filter((entry) => entry.currency !== "" || entry.total !== 0)
    .map((entry) => ({
      key: entry.currency || "none",
      label: entry.currency || NO_CURRENCY_LABEL,
      amountLabel: balanceLabel(entry.total, entry.currency || null, settings),
    }));

  const firstKey = rows.length > 0 ? rows[0].label : null;
  const showConverted =
    Boolean(mainCurrency) && Boolean(total.currency) && total.currency !== firstKey;

  return {
    label: headerLabel(wallets, filtered),
    totalLabel: balanceLabel(total.total, total.currency, settings),
    canShowBreakdown: canExpand(wallets, mainCurrency),
    rows,
    convertedCaption: showConverted ? `Total in ${mainCurrency}` : null,
    convertedLabel: showConverted
      ? balanceLabel(total.total, total.currency, settings)
      : null,
  };
}
