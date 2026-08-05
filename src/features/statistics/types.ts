import type { CategoryKind } from "@/db/enums";

/** What the summary card groups by. Mirrors the reference's `GroupByType`. */
export type GroupBy = "category" | "tag" | "records";

/** The three tabs of the statistics screen, exactly as the reference has them. */
export type StatisticsTab = "expenses" | "income" | "balance";

/** The card above every chart: period total plus the two central tendencies. */
export type OverviewView = {
  totalLabel: string;
  averageLabel: string;
  medianLabel: string;
};

/** One category or tag line in the summary card. */
export type BreakdownRow = {
  key: string;
  label: string;
  icon: string;
  /** Converted magnitude, for the pie's share maths. */
  total: number;
  amountLabel: string;
  percentLabel: string;
  /** 0–1 against the largest row, for the progress bar. */
  share: number;
  /** Category name or tag text — what the drill-down filters on. */
  name: string;
  /** Null for a tag row. */
  categoryKind: CategoryKind | null;
};

/** One selectable bar. `date` is the bucket start in the viewer's calendar. */
export type BucketView = {
  key: string;
  date: Date;
  incomeValue: number;
  expenseValue: number;
};

/** A record line inside the "Records" grouping. */
export type RecordRowView = {
  id: number;
  title: string;
  icon: string;
  subtitleLabel: string;
  amountLabel: string;
  direction: "income" | "expense" | "neutral";
};
