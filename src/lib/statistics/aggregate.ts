/**
 * Pure aggregation over records for the statistics screens. No DB, no React,
 * no formatting beyond the percentage label the pie legend needs.
 *
 * TRANSFERS ARE EXCLUDED FROM EVERY STATISTIC. A transfer is a single row that
 * moves money between two wallets, so counting it as income or expense would
 * double-count it. Every exported function filters them out at its entry point
 * (`excludeTransfers`), so callers never have to remember to.
 *
 * A record is bucketed by its local calendar date in ITS OWN timezone, never
 * the viewer's — same rule the day headers use.
 *
 * Ported from `statistics-calculator.dart`, `balance-chart-models.dart`,
 * `categories-pie-chart.dart` and `tags-pie-chart.dart`.
 */

import type { CategoryKind } from "@/db/enums";
import type { Record } from "@/db/repositories/records";
import {
  isTransfer,
  localFieldsOf,
  summariseRecords,
  type RecordsSummary,
} from "@/lib/recordFilters";

import {
  bucketKey,
  bucketStarts,
  chartBucketStarts,
  chartRange,
  countDays,
  truncateToBucket,
  type AggregationMethod,
} from "./buckets";

export type BucketTotal = { key: string; date: Date; total: number };

export type CategoryTotal = {
  name: string;
  kind: CategoryKind;
  icon: string | null;
  total: number;
};

export type TagTotal = { tag: string; total: number };

export type WeightedItem = { key: string; total: number };

export type PieSlice = {
  key: string;
  total: number;
  /** 0–1 share of the total; 0 when the total is 0. */
  share: number;
  percent: number;
  percentLabel: string;
};

export type BalancePoint = {
  key: string;
  date: Date;
  income: number;
  expenses: number;
  net: number;
  cumulative: number;
};

/** The stand-in for the aggregated tail of a pie chart. Never a user-facing string. */
export const OTHER_BUCKET = "__other__";

/** Drops transfers. Applied at the entry point of every exported function. */
export function excludeTransfers(records: Record[]): Record[] {
  return records.filter((record) => !isTransfer(record));
}

/** The record's wall-clock date in its own zone, as a local `Date`. */
export function localDateOf(record: Record): Date {
  const fields = localFieldsOf(record);
  return new Date(fields.year, fields.month - 1, fields.day, fields.hour, fields.minute);
}

/** A record without a category is placed by the sign of its value. */
const kindOf = (record: Record): CategoryKind =>
  record.category?.kind ?? (record.value >= 0 ? "income" : "expense");

const amountOf = (record: Record, signed: boolean): number =>
  signed ? record.value : Math.abs(record.value);

/** `a / b`, or 0 when `b` is 0 — the reference renders NaN here, we do not. */
export function safeRatio(a: number, b: number): number {
  return b === 0 ? 0 : a / b;
}

/**
 * Sum per bucket, keyed by the truncated LOCAL date, with every empty bucket in
 * `[from, to]` padded to 0. Buckets outside the range that carry records are
 * kept, matching the reference.
 */
export function bucketTotals(
  records: Record[],
  method: AggregationMethod,
  from: Date,
  to: Date,
  options: { signed?: boolean; now?: Date } = {},
): BucketTotal[] {
  const signed = options.signed ?? false;
  const totals = new Map<number, BucketTotal>();

  const add = (date: Date, amount: number) => {
    const existing = totals.get(date.getTime());
    if (existing) {
      existing.total += amount;
      return;
    }
    totals.set(date.getTime(), { key: bucketKey(date, method), date, total: amount });
  };

  for (const record of excludeTransfers(records)) {
    add(truncateToBucket(localDateOf(record), method), amountOf(record, signed));
  }
  for (const start of bucketStarts(from, to, method, options.now)) {
    if (!totals.has(start.getTime())) add(start, 0);
  }

  return [...totals.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Mean per bucket. For `week` the denominator is the number of DAYS in the
 * interval — the reference shows a per-day figure there because a week-bin mean
 * is not intuitive. Empty buckets DO count towards the mean.
 */
export function computeAverage(
  records: Record[],
  method: AggregationMethod,
  from: Date,
  to: Date,
  isBalance = false,
): number {
  const relevant = excludeTransfers(records);
  if (relevant.length === 0) return 0;

  if (method === "week") {
    const total = relevant.reduce((sum, record) => sum + amountOf(record, isBalance), 0);
    return safeRatio(total, countDays(from, to));
  }

  const buckets = bucketTotals(relevant, method, from, to, { signed: isBalance });
  const total = buckets.reduce((sum, bucket) => sum + bucket.total, 0);
  return safeRatio(total, buckets.length);
}

/**
 * Median per bucket, with ZERO buckets dropped first — the deliberate asymmetry
 * with `computeAverage`, which counts them. `week` medians daily sums.
 */
export function computeMedian(
  records: Record[],
  method: AggregationMethod,
  from: Date,
  to: Date,
  isBalance = false,
): number {
  const relevant = excludeTransfers(records);
  if (relevant.length === 0) return 0;

  // Zeros are dropped below, so padding empty daily buckets would be a no-op.
  const values =
    method === "week"
      ? [...unpaddedSums(relevant, "day", isBalance).values()]
      : bucketTotals(relevant, method, from, to, { signed: isBalance }).map(
          (bucket) => bucket.total,
        );

  const nonZero = values.filter((value) => value !== 0).sort((a, b) => a - b);
  if (nonZero.length === 0) return 0;

  const middle = Math.floor(nonZero.length / 2);
  return nonZero.length % 2 === 0
    ? (nonZero[middle - 1] + nonZero[middle]) / 2
    : nonZero[middle];
}

function unpaddedSums(
  records: Record[],
  method: AggregationMethod,
  signed: boolean,
): Map<number, number> {
  const sums = new Map<number, number>();
  for (const record of records) {
    const key = truncateToBucket(localDateOf(record), method).getTime();
    sums.set(key, (sums.get(key) ?? 0) + amountOf(record, signed));
  }
  return sums;
}

const byAbsoluteTotalDesc = (a: { total: number }, b: { total: number }): number =>
  Math.abs(b.total) - Math.abs(a.total);

/** Signed totals per category, keyed by `name + "_" + kind` (categories have no id). */
export function aggregateByCategory(records: Record[]): CategoryTotal[] {
  const totals = new Map<string, CategoryTotal>();
  for (const record of excludeTransfers(records)) {
    const category = record.category;
    if (!category) continue;
    const key = `${category.name}_${category.kind}`;
    const existing = totals.get(key);
    if (existing) {
      existing.total += record.value;
      continue;
    }
    totals.set(key, {
      name: category.name,
      kind: category.kind,
      icon: category.icon,
      total: record.value,
    });
  }
  return [...totals.values()].sort(byAbsoluteTotalDesc);
}

/**
 * Signed totals per tag. A record carrying N tags contributes its FULL value to
 * each of them, so shares are over tag-INSTANCES and their sum exceeds the
 * period total — the reference's behaviour, and the reason a tag pie must be
 * normalised against the tag-instance total rather than the record total.
 */
export function aggregateByTag(records: Record[]): TagTotal[] {
  const totals = new Map<string, number>();
  for (const record of excludeTransfers(records)) {
    for (const tag of record.tags) {
      totals.set(tag, (totals.get(tag) ?? 0) + record.value);
    }
  }
  return [...totals.entries()]
    .map(([tag, total]) => ({ tag, total }))
    .sort(byAbsoluteTotalDesc);
}

/**
 * Top `n` items, plus an aggregated tail keyed `OTHER_BUCKET` — added ONLY when
 * more than `n + 1` items exist, so a single leftover is shown by name rather
 * than hidden behind "Other". Items are assumed already ordered.
 *
 * The reference keys the tail with the localized "Others" label, which collides
 * with a real category of that name; the sentinel fixes that.
 */
export function topNWithOther<T extends WeightedItem>(
  items: T[],
  n: number,
): (T | WeightedItem)[] {
  const limit = items.length > n + 1 ? n : items.length;
  const top: (T | WeightedItem)[] = items.slice(0, limit);
  if (limit < items.length) {
    const rest = items.slice(limit).reduce((sum, item) => sum + item.total, 0);
    top.push({ key: OTHER_BUCKET, total: rest });
  }
  return top;
}

/** Shares and percentage labels, guarded against a zero denominator. */
export function toPieSlices(items: WeightedItem[], total: number): PieSlice[] {
  const denominator = Math.abs(total);
  return items.map((item) => {
    const share = safeRatio(Math.abs(item.total), denominator);
    const percent = share * 100;
    return {
      key: item.key,
      total: item.total,
      share,
      percent,
      percentLabel: `${percent.toFixed(2)}%`,
    };
  });
}

/**
 * Income / expense split per bucket over the (wider) chart window, plus a
 * running cumulative balance that starts at 0 before the first bucket. The
 * split is by CATEGORY KIND; transfers are excluded.
 */
export function balanceComparison(
  records: Record[],
  method: AggregationMethod,
  from: Date,
  to: Date,
): BalancePoint[] {
  const range = chartRange(method, from, to);
  const points = new Map<string, BalancePoint>();
  for (const start of chartBucketStarts(range)) {
    const key = bucketKey(start, method);
    if (!points.has(key)) {
      points.set(key, { key, date: start, income: 0, expenses: 0, net: 0, cumulative: 0 });
    }
  }

  for (const record of excludeTransfers(records)) {
    const point = points.get(bucketKey(localDateOf(record), method));
    if (!point) continue;
    const amount = Math.abs(record.value);
    if (kindOf(record) === "income") point.income += amount;
    else point.expenses += amount;
  }

  const ordered = [...points.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
  let running = 0;
  for (const point of ordered) {
    point.net = point.income - point.expenses;
    running += point.net;
    point.cumulative = running;
  }
  return ordered;
}

export type PeriodSummary = RecordsSummary;

/**
 * Period totals for the overview card: income and expenses as magnitudes,
 * balance signed, transfers excluded. Delegates to the shared summariser so the
 * statistics screens and the records list can never disagree.
 */
export function summariseForPeriod(records: Record[]): PeriodSummary {
  return summariseRecords(records);
}
