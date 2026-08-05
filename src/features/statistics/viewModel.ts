import type { Record as DomainRecord } from "@/db/repositories/records";
import {
  computeConvertedTotal,
  type ConvertedTotal,
  type CurrencyAmount,
  type RateTable,
} from "@/lib/currency";
import {
  formatCurrency,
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

/**
 * Domain records → the pre-formatted strings the statistics components print.
 *
 * CARDS convert: every total here runs through {@link computeConvertedTotal} so
 * a period spanning several wallet currencies still adds up to one figure in
 * the main currency. CHARTS do not — they sum raw values, as the reference does.
 */

export type StatsContext = {
  settings: FormatSettings;
  rates: RateTable;
  /** Wallet id → its currency code. */
  currencyByWallet: Record<number, string | null>;
};

/* ------------------------------------------------------------- currency */

/** The currency an amount is denominated in — its wallet's, else the main one. */
export function currencyOf(record: DomainRecord, context: StatsContext): string | null {
  const own = record.walletId === null ? undefined : context.currencyByWallet[record.walletId];
  return own ?? context.settings.mainCurrency;
}

const pairsOf = (
  records: readonly DomainRecord[],
  context: StatsContext,
  absolute: boolean,
): CurrencyAmount[] =>
  records.map((record) => ({
    currency: currencyOf(record, context),
    amount: absolute ? Math.abs(record.value) : record.value,
  }));

/** The converted total of `records`, with the currency it ended up in. */
export function convertedTotal(
  records: readonly DomainRecord[],
  context: StatsContext,
  absolute = false,
): ConvertedTotal {
  return computeConvertedTotal(
    pairsOf(records, context, absolute),
    context.settings.mainCurrency,
    context.rates,
  );
}

/** The converted total of `records`, formatted. */
export function totalLabel(
  records: readonly DomainRecord[],
  context: StatsContext,
  absolute = false,
): string {
  const { total, currency } = convertedTotal(records, context, absolute);
  return formatCurrency(total, currency, context.settings);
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
  const { total, currency } = convertedTotal(list, context, !isBalance);
  const average = computeAverage(list, method, from, to, isBalance);
  const median = computeMedian(list, method, from, to, isBalance);
  const money = (value: number) => formatCurrency(value, currency, context.settings);

  return {
    totalLabel: formatCurrency(total, currency, context.settings),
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
