import type { IconName } from "@/components/ui";
import type { Record as DomainRecord } from "@/db/repositories/records";
import type { PieSlice as PieSliceView } from "@/models";
import { formatCurrency, formatDate, type FormatSettings } from "@/lib/format";
import { isTransfer } from "@/lib/recordFilters";
import {
  aggregateByCategory,
  aggregateByTag,
  safeRatio,
  topNWithOther,
  toPieSlices,
} from "@/lib/statistics";

import type { BreakdownRow, RecordRowView } from "./types";
import { convertedTotal, currencyOf, type StatsContext } from "./viewModel";

/**
 * Per-category and per-tag breakdown rows, the donut's slices and the record
 * lines. Every total is CONVERTED to the main currency — these are card
 * figures, not chart values — and every share divides through `safeRatio`.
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

/** Converts each group, then derives the shares every row needs. */
function toRows(
  entries: readonly BreakdownEntry[],
  groups: Map<string, DomainRecord[]>,
  context: StatsContext,
): BreakdownRow[] {
  const converted = entries.map((entry) => {
    const result = convertedTotal(groups.get(entry.key) ?? [], context, true);
    return { entry, total: Math.abs(result.total), currency: result.currency };
  });
  converted.sort((a, b) => b.total - a.total);

  const sum = converted.reduce((running, item) => running + item.total, 0);
  const max = converted.length > 0 ? (converted[0]?.total ?? 0) : 0;

  return converted.map(({ entry, total, currency }) => {
    const percent = safeRatio(total, sum) * 100;
    return {
      key: entry.key,
      label: entry.label,
      icon: entry.icon,
      name: entry.name,
      categoryKind: entry.kind,
      total,
      amountLabel: formatCurrency(total, currency, context.settings),
      percentLabel: `${percent.toFixed(2)}%`,
      share: safeRatio(total, max),
    };
  });
}

/** One row per category, ordered by converted magnitude. */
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
  currency: string | null,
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
      amountLabel: formatCurrency(slice.total, currency, settings),
      percentLabel: slice.percentLabel,
    };
  });
}

/* -------------------------------------------------------------- records */

/** Record lines, newest first. */
export function buildRecordRows(
  records: readonly DomainRecord[],
  context: StatsContext,
): RecordRowView[] {
  return [...records]
    .sort((a, b) => b.utcDate.getTime() - a.utcDate.getTime())
    .map((record) => {
      const title = record.title?.trim();
      const kind = record.category?.kind ?? (record.value >= 0 ? "income" : "expense");
      return {
        id: record.id,
        title: title && title.length > 0 ? title : (record.category?.name ?? ""),
        icon: isTransfer(record) ? "transfer" : (record.category?.icon ?? "note"),
        subtitleLabel: formatDate(record.utcDate, context.settings),
        amountLabel: formatCurrency(
          Math.abs(record.value),
          currencyOf(record, context),
          context.settings,
        ),
        direction: isTransfer(record) ? "neutral" : kind,
      };
    });
}
