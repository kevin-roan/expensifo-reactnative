import type { CustomIntervalUnit, RecurrentPeriod } from "@/db/enums";
import type { RecurringPattern } from "@/db/repositories/recurring";
import type { CurrencyAmount, RateTable } from "@/lib/currency";
import { convertTotal } from "@/lib/currency";
import type { FormatSettings } from "@/lib/format";
import { formatAmount, formatCurrency } from "@/lib/format";
import { periodLabel } from "@/lib/recurrence";

import { anchorSubtitle, compareByAnchor, unitBucketFor } from "./anchor";

/** One pattern, pre-formatted for the list. */
export type RecurringRowModel = {
  id: string;
  title: string;
  icon: string;
  /** Anchor-derived line: weekday, "Day N" or month + day. */
  subtitle: string | null;
  amountLabel: string;
  direction: "income" | "expense" | "neutral";
};

/** A period bucket with its own total. */
export type RecurringGroupModel = {
  key: string;
  periodLabel: string;
  totalLabel: string;
  rows: RecurringRowModel[];
};

export type PatternGroupInput = {
  patterns: readonly RecurringPattern[];
  /** Wallet id → currency, as stored (no fallback applied). */
  walletCurrencies: Record<number, string | null>;
  settings: FormatSettings;
  rates: RateTable;
};

type GroupKey = {
  period: RecurrentPeriod;
  customIntervalValue: number | null;
  customIntervalUnit: CustomIntervalUnit | null;
};

/**
 * Two patterns share a group only when their period AND their custom interval
 * match, so "every 6 months" and "every 3 months" stay apart — and a custom
 * "every 1 month" is a different group from the plain monthly period.
 */
function groupKeyOf(pattern: RecurringPattern): string {
  return [
    pattern.period,
    pattern.customIntervalValue ?? "",
    pattern.customIntervalUnit ?? "",
  ].join("|");
}

/** The currency an amount is denominated in: the wallet's, exactly as stored. */
function currencyOf(
  pattern: RecurringPattern,
  walletCurrencies: Record<number, string | null>,
): string | null {
  if (pattern.walletId === null) return null;
  const currency = walletCurrencies[pattern.walletId];
  return currency && currency.length > 0 ? currency : null;
}

function buildRow(
  pattern: RecurringPattern,
  key: GroupKey,
  input: PatternGroupInput,
): RecurringRowModel {
  const { settings, walletCurrencies } = input;
  const currency = currencyOf(pattern, walletCurrencies);
  const title = pattern.title?.trim();

  return {
    id: pattern.id,
    title: title && title.length > 0 ? title : (pattern.categoryName ?? ""),
    icon: pattern.categoryIcon ?? "note",
    subtitle: anchorSubtitle(
      pattern,
      unitBucketFor(key.period, key.customIntervalUnit),
      settings,
    ),
    amountLabel: formatCurrency(pattern.value, currency, settings),
    direction: pattern.categoryKind ?? "neutral",
  };
}

/**
 * The group total, following the reference's multi-currency rule to the letter:
 *
 * - no wallet currency anywhere → a plain, symbol-less sum;
 * - exactly one currency        → the raw sum labelled in it;
 * - several currencies          → converted into the main currency (a missing
 *   rate contributes its amount unconverted, which is what `convertTotal` does);
 * - several currencies but no main currency set → the plain sum again.
 *
 * The currency of a wallet that has none falls back to the main currency here,
 * unlike the per-row amount, which shows only what the wallet actually stores.
 */
function totalLabel(patterns: readonly RecurringPattern[], input: PatternGroupInput): string {
  const { settings, walletCurrencies, rates } = input;
  const main = settings.mainCurrency && settings.mainCurrency.length > 0
    ? settings.mainCurrency
    : null;

  const pairs: CurrencyAmount[] = patterns.map((pattern) => ({
    currency: currencyOf(pattern, walletCurrencies) ?? main,
    amount: pattern.value,
  }));

  const sum = pairs.reduce((running, pair) => running + pair.amount, 0);
  const currencies: string[] = [];
  for (const pair of pairs) {
    if (pair.currency && !currencies.includes(pair.currency)) currencies.push(pair.currency);
  }

  if (currencies.length === 0) return formatAmount(sum, settings);
  if (currencies.length === 1) return formatCurrency(sum, currencies[0], settings);
  if (main === null) return formatAmount(sum, settings);
  return formatCurrency(convertTotal(pairs, main, rates), main, settings);
}

/**
 * Groups the profile's patterns for the list. Patterns without a period are
 * dropped — they can never fire — and groups keep the order in which they were
 * first met, which is the patterns' own chronological order.
 */
export function buildPatternGroups(input: PatternGroupInput): RecurringGroupModel[] {
  const order: string[] = [];
  const buckets = new Map<string, { key: GroupKey; patterns: RecurringPattern[] }>();

  for (const pattern of input.patterns) {
    if (pattern.period === null) continue;
    const id = groupKeyOf(pattern);
    const existing = buckets.get(id);
    if (existing) {
      existing.patterns.push(pattern);
      continue;
    }
    order.push(id);
    buckets.set(id, {
      key: {
        period: pattern.period,
        customIntervalValue: pattern.customIntervalValue,
        customIntervalUnit: pattern.customIntervalUnit,
      },
      patterns: [pattern],
    });
  }

  return order.map((id) => {
    const bucket = buckets.get(id)!;
    const { key } = bucket;
    const sorted = [...bucket.patterns].sort(
      compareByAnchor(unitBucketFor(key.period, key.customIntervalUnit)),
    );
    return {
      key: id,
      periodLabel: periodLabel(key.period, key.customIntervalValue, key.customIntervalUnit),
      totalLabel: totalLabel(bucket.patterns, input),
      rows: sorted.map((pattern) => buildRow(pattern, key, input)),
    };
  });
}
