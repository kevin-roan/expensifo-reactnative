import type { IconName } from "@/components/ui/icons";

/**
 * Shared view models for the presentational primitives in `src/components`.
 *
 * Domain models live beside their queries in `src/db/repositories`, and each
 * feature owns the pre-formatted shapes its own screens render. What remains
 * here is only what more than one feature hands to a shared chart or control.
 */

/** A grouped bar chart's datum: two series sharing one label. */
export type BarDatum = {
  label: string;
  incomeValue: number;
  expenseValue: number;
};

export type LinePoint = {
  label: string;
  value: number;
};

export type LineSeries = {
  key: string;
  label: string;
  /** Solid for the primary series, dashed for the comparison series. */
  emphasis: "primary" | "secondary";
  points: LinePoint[];
};

/** One wedge of a donut chart, with its share already resolved. */
export type PieSlice = {
  id: string;
  label: string;
  icon: IconName;
  /** 0 – 1 share of the total. */
  share: number;
  amountLabel: string;
  percentLabel: string;
};

/** A choice in a picker sheet. */
export type SelectOption = {
  key: string;
  label: string;
  description?: string;
};
