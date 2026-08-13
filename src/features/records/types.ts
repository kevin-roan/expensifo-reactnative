import type { CategoryKind } from "@/db/enums";

/**
 * The pre-formatted shapes the records screen renders. Everything here is a
 * string the components print verbatim — the hooks own the formatting, the
 * components own none of it.
 */

export type AmountDirection = "income" | "expense" | "neutral";

/** One row of the record list. */
export type RecordRowView = {
  /** Row identity — negative for the projections of a recurring pattern. */
  id: number;
  key: string;
  title: string;
  /** Category icon name. */
  icon: string;
  amountLabel: string;
  direction: AmountDirection;
  isRecurring: boolean;
  /** A projected occurrence: rendered dimmed, opened read-only, never selectable. */
  isFuture: boolean;
  /** The recurring pattern behind the row, when there is one. */
  patternId: string | null;
  /** The row's UTC instant — the occurrence a future row projects. */
  utcMillis: number;
  timeLabel: string;
  /** The note, already clipped to the preferred number of rows. */
  noteLabel: string | null;
  noteLines: number;
  tags: string[];
};

/** One calendar day of records with its own total. */
export type DayGroupView = {
  key: string;
  dayLabel: string;
  weekdayLabel: string;
  monthYearLabel: string;
  totalLabel: string;
  totalDirection: AmountDirection;
  records: RecordRowView[];
};

/** The income / expenses / balance box above the list. */
export type SummaryView = {
  incomeLabel: string;
  expenseLabel: string;
  balanceLabel: string;
  balanceDirection: AmountDirection;
  /** `colorizeAmounts`: off renders every figure neutral, without arrows. */
  colorize: boolean;
};

/** A category as the filter sheet lists it. */
export type CategoryFilterOption = {
  key: string;
  label: string;
  name: string;
  kind: CategoryKind;
};

