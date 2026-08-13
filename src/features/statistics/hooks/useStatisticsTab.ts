import { useCallback, useMemo, useState } from "react";

import type { Record as DomainRecord } from "@/db/repositories/records";
import {
  balanceComparison,
  bucketTotals,
  chartRange,
  localDateOf,
  truncateToBucket,
  type AggregationMethod,
} from "@/lib/statistics";

import type { SliceSelection } from "../selection";
import type { BucketView, GroupBy } from "../types";

/** The per-tab controls: grouping, which chart is drawn, and the pie selection. */
export type TabControls = {
  groupBy: GroupBy;
  setGroupBy: (next: GroupBy) => void;
  showPie: boolean;
  toggleChart: () => void;
  /** The selected pie slice; null when nothing (or the bar chart) is shown. */
  slice: SliceSelection | null;
  /** Toggles: selecting the already-selected slice clears it. */
  selectSlice: (next: SliceSelection) => void;
};

/**
 * Switching the chart clears every selection, exactly as the reference does —
 * a pie has no buckets and a bar chart no slices, so a stale selection would
 * silently filter the summary with nothing on screen to explain it. Changing
 * the grouping to Categories or Tags clears the slice too; only the switch TO
 * Records keeps it, because the record list filters by it.
 */
export function useTabControls(
  clearBucket: () => void,
  initialGroupBy: GroupBy = "category",
  clearBucketOnGroupChange = false,
): TabControls {
  const [groupBy, setGroupByState] = useState<GroupBy>(initialGroupBy);
  const [showPie, setShowPie] = useState(false);
  const [slice, setSlice] = useState<SliceSelection | null>(null);

  const toggleChart = useCallback(() => {
    setShowPie((current) => !current);
    setSlice(null);
    clearBucket();
  }, [clearBucket]);

  const setGroupBy = useCallback(
    (next: GroupBy) => {
      setGroupByState(next);
      if (next !== "records") {
        setSlice(null);
        if (clearBucketOnGroupChange) clearBucket();
      }
    },
    [clearBucket, clearBucketOnGroupChange],
  );

  const selectSlice = useCallback((next: SliceSelection) => {
    setSlice((current) => (current?.key === next.key ? null : next));
  }, []);

  return { groupBy, setGroupBy, showPie, toggleChart, slice, selectSlice };
}

/**
 * Bars for a single-series tab, over the chart window — which is deliberately
 * wider than the selected period, so a month view charts its whole year.
 * Charts sum RAW values; only the cards convert.
 */
export function useSingleSeriesBuckets(
  records: readonly DomainRecord[],
  method: AggregationMethod,
  from: Date,
  to: Date,
): BucketView[] {
  return useMemo(() => {
    const range = chartRange(method, from, to);
    // `now: range.end` disables the future-capping bucket padding applies to
    // averages: a chart shows its whole window, empty buckets included.
    return bucketTotals([...records], method, range.start, range.end, {
      now: range.end,
    }).map((bucket) => ({
      key: bucket.key,
      date: bucket.date,
      incomeValue: Math.abs(bucket.total),
      expenseValue: 0,
    }));
  }, [records, method, from, to]);
}

/** Income against expenses per bucket, plus the cumulative net line. */
export function useBalanceBuckets(
  records: readonly DomainRecord[],
  method: AggregationMethod,
  from: Date,
  to: Date,
): { buckets: BucketView[]; net: BucketView[]; cumulative: number[] } {
  return useMemo(() => {
    const points = balanceComparison([...records], method, from, to);
    return {
      buckets: points.map((point) => ({
        key: point.key,
        date: point.date,
        incomeValue: point.income,
        expenseValue: point.expenses,
      })),
      net: points.map((point) => ({
        key: point.key,
        date: point.date,
        incomeValue: Math.max(point.net, 0),
        expenseValue: Math.max(-point.net, 0),
      })),
      cumulative: points.map((point) => point.cumulative),
    };
  }, [records, method, from, to]);
}

/** The records left once the selected bucket is applied. */
export function useRecordsInBucket(
  records: readonly DomainRecord[],
  method: AggregationMethod,
  selected: Date | null,
): DomainRecord[] {
  return useMemo(() => {
    if (selected === null) return [...records];
    const target = selected.getTime();
    return records.filter(
      (record) => truncateToBucket(localDateOf(record), method).getTime() === target,
    );
  }, [records, method, selected]);
}
