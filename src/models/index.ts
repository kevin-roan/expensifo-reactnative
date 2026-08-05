import type { IconName } from "@/components/ui/icons";

/** UI-only view models. No persistence, no business rules — display shapes. */

export type MovementType = "income" | "expense" | "transfer";

export type Category = {
  id: string;
  name: string;
  icon: IconName;
  type: Exclude<MovementType, "transfer">;
  /** Pre-formatted for display, e.g. "18 records". */
  usageLabel?: string;
};

export type Wallet = {
  id: string;
  name: string;
  icon: IconName;
  kind: "bank" | "card" | "cash" | "crypto" | "savings";
  balanceLabel: string;
  currencyCode: string;
  maskedNumber?: string;
  excludedFromTotal?: boolean;
};

export type Transaction = {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  icon: IconName;
  walletName: string;
  amountLabel: string;
  direction: MovementType;
  dateLabel: string;
  timeLabel: string;
  note?: string;
  tagIds?: string[];
  recurring?: boolean;
};

export type TransactionGroup = {
  key: string;
  /** "Today", "May 27, 2021" … */
  dateLabel: string;
  totalLabel: string;
  transactions: Transaction[];
};

export type Tag = {
  id: string;
  name: string;
  usageLabel: string;
};

export type Currency = {
  code: string;
  name: string;
  symbol: string;
  rateLabel?: string;
  isMain?: boolean;
};

export type Profile = {
  id: string;
  name: string;
  initials: string;
  subtitle: string;
  active?: boolean;
};

export type RecurringPattern = {
  id: string;
  title: string;
  icon: IconName;
  categoryName: string;
  amountLabel: string;
  direction: Exclude<MovementType, "transfer">;
  periodLabel: string;
  nextOccurrenceLabel: string;
  active: boolean;
};

/** Charts */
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

export type PieSlice = {
  id: string;
  label: string;
  icon: IconName;
  /** 0 – 1 share of total. */
  share: number;
  amountLabel: string;
  percentLabel: string;
};

export type SummaryRow = {
  id: string;
  label: string;
  valueLabel: string;
  captionLabel?: string;
  direction?: MovementType;
};

export type PeriodOption = {
  key: string;
  label: string;
};

/** Settings */
export type SelectOption = {
  key: string;
  label: string;
  description?: string;
};

export type CsvColumnMapping = {
  id: string;
  sourceColumn: string;
  targetField: string;
  sampleValue: string;
};

export type CsvPreviewRow = {
  id: string;
  cells: string[];
};

export type BackupEntry = {
  id: string;
  fileName: string;
  sizeLabel: string;
  createdAtLabel: string;
};

export type Contributor = {
  id: string;
  name: string;
  initials: string;
  roleLabel: string;
};
