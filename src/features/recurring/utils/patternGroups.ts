import type { CustomIntervalUnit, RecurrentPeriod } from "@/db/enums";
import type { RecurringPattern } from "@/db/repositories/recurring";
import type { FormatSettings } from "@/lib/format";
import { formatAmount } from "@/lib/format";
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
  settings: FormatSettings;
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

function buildRow(
  pattern: RecurringPattern,
  key: GroupKey,
  input: PatternGroupInput,
): RecurringRowModel {
  const { settings } = input;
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
    amountLabel: formatAmount(pattern.value, settings),
    direction: pattern.categoryKind ?? "neutral",
  };
}

/** The group total: the plain sum of every pattern's amount. */
function totalLabel(patterns: readonly RecurringPattern[], input: PatternGroupInput): string {
  const sum = patterns.reduce((running, pattern) => running + pattern.value, 0);
  return formatAmount(sum, input.settings);
}

/**
 * Groups the patterns for the list. Patterns without a period are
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
