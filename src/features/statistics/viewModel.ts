import type { Record as DomainRecord } from "@/db/repositories/records";
import {
  formatAmount,
  formatDate,
  formatDateRange,
  formatMonthYear,
  type FormatSettings,
} from "@/lib/format";
import {
  computeAverage,
  computeMedian,
  endOfBucket,
  type AggregationMethod,
} from "@/lib/statistics";

import type { OverviewView } from "./types";

/** Domain records → the pre-formatted strings the statistics components print. */

export type StatsContext = {
  settings: FormatSettings;
};

/* ---------------------------------------------------------------- totals */

/** The plain sum of `records`, magnitudes only when `absolute`. */
export function sumOf(records: readonly DomainRecord[], absolute = false): number {
  return records.reduce(
    (total, record) => total + (absolute ? Math.abs(record.value) : record.value),
    0,
  );
}

/** The total of `records`, formatted. */
export function totalLabel(
  records: readonly DomainRecord[],
  context: StatsContext,
  absolute = false,
): string {
  return formatAmount(sumOf(records, absolute), context.settings);
}

/* ------------------------------------------------------------- overview */

const AVERAGE_LABEL: Record<AggregationMethod, string> = {
  // WEEK deliberately reads per-day: a week-bin mean is not intuitive.
  day: "Average of %s a day",
  week: "Average of %s a day",
  month: "Average of %s a month",
  year: "Average of %s a year",
};

const MEDIAN_LABEL: Record<AggregationMethod, string> = {
  day: "Median of %s a day",
  week: "Median of %s a day",
  month: "Median of %s a month",
  year: "Median of %s a year",
};

/** Period total, average and median, with the average's label keyed by method. */
export function buildOverview(
  records: readonly DomainRecord[],
  method: AggregationMethod,
  from: Date,
  to: Date,
  context: StatsContext,
  isBalance = false,
): OverviewView {
  const list = [...records];
  const total = sumOf(list, !isBalance);
  const average = computeAverage(list, method, from, to, isBalance);
  const median = computeMedian(list, method, from, to, isBalance);
  const money = (value: number) => formatAmount(value, context.settings);

  return {
    totalLabel: formatAmount(total, context.settings),
    averageLabel: AVERAGE_LABEL[method].replace("%s", money(average)),
    medianLabel: MEDIAN_LABEL[method].replace("%s", money(median)),
  };
}

/* --------------------------------------------------------------- labels */

/** How a selected bucket retitles the screen header. */
export function bucketLabel(
  date: Date,
  method: AggregationMethod,
  settings: FormatSettings,
): string {
  switch (method) {
    case "day":
      return formatDate(date, settings);
    case "week":
      return formatDateRange(date, endOfBucket(date, "week"), settings);
    case "month":
      return formatMonthYear(date, settings);
    case "year":
      return String(date.getFullYear());
  }
}
