import type { IconName } from "@/components/ui";
import type { Record as DomainRecord } from "@/db/repositories/records";
import type { PieSlice as PieSliceView } from "@/models";
import { formatAmount, type FormatSettings } from "@/lib/format";
import {
  aggregateByCategory,
  aggregateByTag,
  safeRatio,
  topNWithOther,
  toPieSlices,
} from "@/lib/statistics";

import type { BreakdownRow } from "./types";
import { sumOf, type StatsContext } from "./viewModel";

/**
 * Per-category and per-tag breakdown rows, the donut's slices and the record
 * lines. Every share divides through `safeRatio`.
 */

/** Shown for the aggregated pie tail. */
export const OTHERS_LABEL = "Others";

/** Groups records under every key they belong to (a record can carry N tags). */
function groupBy(
  records: readonly DomainRecord[],
  keysOf: (record: DomainRecord) => string[],
): Map<string, DomainRecord[]> {
  const groups = new Map<string, DomainRecord[]>();
  for (const record of records) {
    for (const key of keysOf(record)) {
      const bucket = groups.get(key);
      if (bucket) bucket.push(record);
      else groups.set(key, [record]);
    }
  }
  return groups;
}

type BreakdownEntry = {
  key: string;
  label: string;
  icon: string;
  name: string;
  kind: BreakdownRow["categoryKind"];
};

/** Totals each group, then derives the shares every row needs. */
function toRows(
  entries: readonly BreakdownEntry[],
  groups: Map<string, DomainRecord[]>,
  context: StatsContext,
): BreakdownRow[] {
  const totalled = entries.map((entry) => ({
    entry,
    total: Math.abs(sumOf(groups.get(entry.key) ?? [], true)),
  }));
  totalled.sort((a, b) => b.total - a.total);

  const sum = totalled.reduce((running, item) => running + item.total, 0);
  const max = totalled.length > 0 ? (totalled[0]?.total ?? 0) : 0;

  return totalled.map(({ entry, total }) => {
    const percent = safeRatio(total, sum) * 100;
    return {
      key: entry.key,
      label: entry.label,
      icon: entry.icon,
      name: entry.name,
      categoryKind: entry.kind,
      total,
      amountLabel: formatAmount(total, context.settings),
      percentLabel: `${percent.toFixed(2)}%`,
      share: safeRatio(total, max),
    };
  });
}

/** One row per category, ordered by magnitude. */
export function buildCategoryRows(
  records: readonly DomainRecord[],
  context: StatsContext,
): BreakdownRow[] {
  const list = [...records];
  const entries = aggregateByCategory(list).map((total) => ({
    key: `${total.name}_${total.kind}`,
    label: total.name,
    icon: total.icon ?? "note",
    name: total.name,
    kind: total.kind,
  }));
  const groups = groupBy(list, (record) =>
    record.category ? [`${record.category.name}_${record.category.kind}`] : [],
  );
  return toRows(entries, groups, context);
}

/**
 * One row per tag. A record carrying N tags contributes its full value to each,
 * so the rows deliberately sum to more than the period total.
 */
export function buildTagRows(
  records: readonly DomainRecord[],
  context: StatsContext,
): BreakdownRow[] {
  const list = [...records];
  const entries = aggregateByTag(list).map((total) => ({
    key: total.tag,
    label: total.tag,
    icon: "tag",
    name: total.tag,
    kind: null,
  }));
  return toRows(entries, groupBy(list, (record) => record.tags), context);
}

/**
 * The donut's slices: the top `limit` rows plus an aggregated tail. The tail is
 * keyed with a sentinel rather than a localised "Others", so a real category of
 * that name cannot collide with it.
 */
export function buildPieSlices(
  rows: readonly BreakdownRow[],
  limit: number,
  settings: FormatSettings,
): PieSliceView[] {
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const sum = rows.reduce((running, row) => running + row.total, 0);
  const items = topNWithOther(
    rows.map((row) => ({ key: row.key, total: row.total })),
    limit,
  );

  return toPieSlices(items, sum).map((slice) => {
    const row = byKey.get(slice.key);
    return {
      id: slice.key,
      label: row?.label ?? OTHERS_LABEL,
      icon: (row?.icon ?? "note") as IconName,
      share: slice.share,
      amountLabel: formatAmount(slice.total, settings),
      percentLabel: slice.percentLabel,
    };
  });
}

