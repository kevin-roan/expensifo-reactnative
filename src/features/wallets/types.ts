import type { IconName } from "@/components/ui/icons";

/** Pre-formatted shapes the wallet components render. No domain values here. */

export type WalletListItem = {
  id: number;
  name: string;
  icon: IconName;
  iconEmoji: string | null;
  /** Balance rendered with the wallet's own currency, never converted. */
  balanceLabel: string;
  isPredefined: boolean;
  isArchived: boolean;
};

/** One row of the per-currency balance breakdown. */
export type BreakdownRow = {
  key: string;
  /** The ISO code, or the "no currency" caption. */
  label: string;
  amountLabel: string;
};

/** The wallets tab header: what the total says and whether it can expand. */
export type WalletTotals = {
  label: string;
  totalLabel: string;
  canShowBreakdown: boolean;
  rows: BreakdownRow[];
  /** "Total in <main>" caption + amount, or null when it adds nothing. */
  convertedCaption: string | null;
  convertedLabel: string | null;
};

/** A currency as the wallet-facing picker lists it. */
export type CurrencyOption = {
  code: string;
  name: string;
  symbol: string;
};
