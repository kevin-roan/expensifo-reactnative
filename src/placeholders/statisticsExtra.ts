import type { IconName } from "@/components/ui/icons";
import type { LinePoint, PeriodOption, SummaryRow } from "@/models";

import {
  aggregatedByCategory,
  categoryPieSlices,
  tagPieSlices,
} from "./statistics";

/**
 * Extra display-only content for the statistics drill-down screens.
 * Nothing here is computed at runtime — every value is authored copy.
 */

export const statisticsTabs: PeriodOption[] = [
  { key: "overview", label: "Overview" },
  { key: "categories", label: "Categories" },
  { key: "tags", label: "Tags" },
  { key: "balance", label: "Balance" },
];

export const statisticsCopy = {
  screenTitle: "Statistics",
  periodSectionTitle: "Period",
  summaryTitle: "Summary",
  summaryCaption: "1 – 31 July 2023",
  barChartTitle: "Income vs expenses",
  barChartCaption: "Last 6 months",
  breakdownTitle: "Breakdown",
  categoryDonutCenterLabel: "$3,875.00",
  categoryDonutCenterCaption: "Total spent",
  tagDonutCenterLabel: "$3,850.00",
  tagDonutCenterCaption: "Tagged spend",
  groupBySheetTitle: "Group by",
  yearSheetTitle: "Select year",
  balanceNavTitle: "View balance comparison",
  balanceNavSubtitle: "This period against the previous one",
  balanceChartTitle: "Balance trend",
  balanceChartCaption: "Last 7 days",
} as const;

export const balanceComparisonCopy = {
  screenTitle: "Balance comparison",
  chartTitle: "Net balance",
  chartCaption: "1 – 31 July 2023 vs. 1 – 30 June 2023",
  comparisonTitle: "Side by side",
  currentLegendLabel: "This period",
  previousLegendLabel: "Previous period",
} as const;

export const categoryStatisticsCopy = {
  trendTitle: "Spending trend",
  trendCaption: "Daily total this period",
  recordsTitle: "Records",
  recordsActionLabel: "See all",
} as const;

export const categoryTrendPoints: LinePoint[] = [
  { label: "01.07", value: 28 },
  { label: "05.07", value: 64 },
  { label: "09.07", value: 41 },
  { label: "13.07", value: 96 },
  { label: "17.07", value: 52 },
  { label: "21.07", value: 118 },
  { label: "25.07", value: 74 },
  { label: "29.07", value: 132 },
];

export const categorySummaryTiles: SummaryRow[] = [
  { id: "cat-sum-total", label: "Total", valueLabel: "$930.00", direction: "expense" },
  { id: "cat-sum-avg", label: "Daily average", valueLabel: "$38.75" },
  { id: "cat-sum-largest", label: "Largest record", valueLabel: "$188.00", direction: "expense" },
  { id: "cat-sum-share", label: "Share of spend", valueLabel: "24%" },
];

export type AggregatedItem = {
  id: string;
  label: string;
  icon: IconName;
  share: number;
  amountLabel: string;
  percentLabel: string;
};

export const aggregatedCategoryItems: AggregatedItem[] = aggregatedByCategory.map(
  (row) => {
    const slice = categoryPieSlices.find((entry) => `agg-${entry.id}` === row.id);
    return {
      id: slice?.id ?? row.id,
      label: row.label,
      icon: slice?.icon ?? "other",
      share: slice?.share ?? 0,
      amountLabel: row.valueLabel,
      percentLabel: row.captionLabel ?? "",
    };
  },
);

export const aggregatedTagItems: AggregatedItem[] = tagPieSlices.map((slice) => ({
  id: slice.id,
  label: slice.label,
  icon: slice.icon,
  share: slice.share,
  amountLabel: slice.amountLabel,
  percentLabel: slice.percentLabel,
}));

export const defaultStatisticsYear = "2023";
