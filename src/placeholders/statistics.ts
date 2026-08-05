import type {
  BarDatum,
  LineSeries,
  PeriodOption,
  PieSlice,
  SummaryRow,
} from "@/models";

export const periodOptions: PeriodOption[] = [
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "quarterly", label: "Quarterly" },
  { key: "yearly", label: "Yearly" },
];

export const groupByOptions: PeriodOption[] = [
  { key: "category", label: "By category" },
  { key: "tag", label: "By tag" },
  { key: "wallet", label: "By wallet" },
];

export const monthlyBars: BarDatum[] = [
  { label: "Feb", incomeValue: 98, expenseValue: 132 },
  { label: "Mar", incomeValue: 110, expenseValue: 188 },
  { label: "Apr", incomeValue: 126, expenseValue: 141 },
  { label: "May", incomeValue: 196, expenseValue: 152 },
  { label: "Jun", incomeValue: 92, expenseValue: 118 },
  { label: "Jul", incomeValue: 188, expenseValue: 314 },
];

export const balanceSeries: LineSeries[] = [
  {
    key: "income",
    label: "Income",
    emphasis: "primary",
    points: [
      { label: "24.05", value: 2400 },
      { label: "25.05", value: 5200 },
      { label: "26.05", value: 3100 },
      { label: "27.05", value: 6400 },
      { label: "28.05", value: 4800 },
      { label: "29.05", value: 8600 },
      { label: "Today", value: 7540 },
    ],
  },
  {
    key: "expense",
    label: "Expense",
    emphasis: "secondary",
    points: [
      { label: "24.05", value: 1200 },
      { label: "25.05", value: 2100 },
      { label: "26.05", value: 3600 },
      { label: "27.05", value: 2400 },
      { label: "28.05", value: 5200 },
      { label: "29.05", value: 4100 },
      { label: "Today", value: 6200 },
    ],
  },
];

export const chartYAxisLabels = ["10k", "5k", "2k", "1k", "0"];

export const chartTooltip = {
  amountLabel: "+$2,100.00",
  captionLabel: "Visa Card",
};

export const categoryPieSlices: PieSlice[] = [
  { id: "pie-rent", label: "Rent", icon: "rent", share: 0.32, amountLabel: "$1,240.00", percentLabel: "32%" },
  { id: "pie-groceries", label: "Groceries", icon: "groceries", share: 0.24, amountLabel: "$930.00", percentLabel: "24%" },
  { id: "pie-subscription", label: "Subscription", icon: "subscription", share: 0.16, amountLabel: "$620.00", percentLabel: "16%" },
  { id: "pie-transport", label: "Transport", icon: "transport", share: 0.12, amountLabel: "$465.00", percentLabel: "12%" },
  { id: "pie-food", label: "Eating out", icon: "food", share: 0.1, amountLabel: "$388.00", percentLabel: "10%" },
  { id: "pie-other", label: "Other", icon: "other", share: 0.06, amountLabel: "$232.00", percentLabel: "6%" },
];

export const tagPieSlices: PieSlice[] = [
  { id: "pie-work", label: "Work", icon: "tag", share: 0.4, amountLabel: "$1,540.00", percentLabel: "40%" },
  { id: "pie-family", label: "Family", icon: "tag", share: 0.35, amountLabel: "$1,350.00", percentLabel: "35%" },
  { id: "pie-fun", label: "Fun", icon: "tag", share: 0.25, amountLabel: "$960.00", percentLabel: "25%" },
];

export const overviewSummary: SummaryRow[] = [
  { id: "sum-income", label: "Income", valueLabel: "$12,800.00", direction: "income" },
  { id: "sum-expense", label: "Expenses", valueLabel: "$10,200.00", direction: "expense" },
  { id: "sum-net", label: "Net balance", valueLabel: "$2,600.00", captionLabel: "vs. $1,900.00 last period" },
  { id: "sum-avg", label: "Daily average", valueLabel: "$340.00", captionLabel: "30 days" },
];

export const statisticsHistory: SummaryRow[] = [
  { id: "hist-1", label: "15 July 2023", valueLabel: "-$1,995.00", captionLabel: "+$286.00", direction: "expense" },
  { id: "hist-2", label: "13 July 2024", valueLabel: "-$1,200.00", captionLabel: "+$9,508.00", direction: "expense" },
  { id: "hist-3", label: "15 July 2023", valueLabel: "-$1,995.00", captionLabel: "+$286.00", direction: "expense" },
  { id: "hist-4", label: "11 July 2023", valueLabel: "-$640.00", captionLabel: "+$1,120.00", direction: "expense" },
];

export const aggregatedByCategory: SummaryRow[] = categoryPieSlices.map((slice) => ({
  id: `agg-${slice.id}`,
  label: slice.label,
  valueLabel: slice.amountLabel,
  captionLabel: slice.percentLabel,
  direction: "expense" as const,
}));

export const categoryDetail = {
  title: "Groceries",
  icon: "groceries" as const,
  totalLabel: "$930.00",
  countLabel: "24 records",
  averageLabel: "$38.75 avg",
  periodLabel: "1 – 31 July 2023",
};

export const yearOptions = ["2021", "2022", "2023", "2024", "2025", "2026"];
