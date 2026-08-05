import type { PeriodOption, SelectOption } from "@/models";

/** Extra display-only content for the Records tab. Never edited by the UI. */

export const recordMonthOptions: PeriodOption[] = [
  { key: "2023-02", label: "Feb" },
  { key: "2023-03", label: "Mar" },
  { key: "2023-04", label: "Apr" },
  { key: "2023-05", label: "May" },
  { key: "2023-06", label: "Jun" },
  { key: "2023-07", label: "Jul" },
  { key: "2023-08", label: "Aug" },
  { key: "2023-09", label: "Sep" },
];

export const defaultRecordMonthKey = "2023-07";

export const recordPeriodSummary = {
  periodLabel: "1 – 31 July 2023",
  captionLabel: "9 records",
  incomeLabel: "$1,340.00",
  expenseLabel: "$601.41",
  balanceLabel: "+$738.59",
};

export const recordSegments: SelectOption[] = [
  { key: "transactions", label: "Transactions" },
  { key: "analytics", label: "Analytics" },
];

export const defaultRecordSegmentKey = "transactions";

export const recordsEmptyState = {
  title: "No records yet",
  description: "Add your first income or expense and it will show up here, grouped by day.",
  actionLabel: "Add a record",
};

export const recordsAnalyticsHint = {
  title: "Analytics lives on its own tab",
  description: "Charts, category splits and comparisons are on the Analytics tab.",
};

export const recordsSearchPlaceholder = "Search records, notes, tags";

export const recordsFilterLabels = {
  title: "Filter records",
  type: "Type",
  range: "Date range",
  sort: "Sort by",
  wallets: "Wallets",
  categories: "Categories",
  reset: "Reset",
  apply: "Apply",
};
