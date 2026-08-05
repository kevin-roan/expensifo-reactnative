import type { Segment } from "@/components/ui";
import type { SelectOption } from "@/models";

/**
 * Content for the add / edit record flow. Amounts are pre-formatted strings —
 * the keypad never computes anything.
 */

export const recordTypeSegments: Segment[] = [
  { key: "expense", label: "Expense" },
  { key: "income", label: "Income" },
  { key: "transfer", label: "Transfer" },
];

export const categoryTypeSegments: Segment[] = [
  { key: "expense", label: "Expense" },
  { key: "income", label: "Income" },
];

export const recordEditorCopy = {
  createTitle: "New record",
  editTitle: "Edit record",
  saveLabel: "Save record",
  saveAndAnotherLabel: "Save & add another",
  notePlaceholder: "Add a note",
  noteLabel: "Note",
  selectCategoryTitle: "Select Category",
  searchPlaceholder: "Search categories",
  addCategoryLabel: "Add",
  walletSheetTitle: "Choose wallet",
  dateSheetTitle: "Date & time",
  tagSheetTitle: "Tags",
  periodSheetTitle: "Repeat every",
};

export const recordDraft = {
  currencySymbol: "$",
  amountLabel: "1,240.00",
  walletCaption: "Spending Wallet · USD",
  categoryName: "Groceries",
  categoryIcon: "groceries",
  walletName: "Spending Wallet",
  fromWalletName: "Bank Account",
  toWalletName: "Spending Wallet",
  dateLabel: "Today, 10:50 am",
  noteValue: "Weekly shop",
  tagsSummary: "Work · Family",
  periodLabel: "Every month",
  recurring: false,
  selectedCategoryId: "cat-groceries",
  selectedWalletId: "wal-spending",
  selectedDateKey: "today",
  selectedPeriodKey: "monthly",
  selectedTagIds: ["tag-work"],
};

export const recordDateOptions: SelectOption[] = [
  { key: "today", label: "Today", description: "25 July 2026, 10:50 am" },
  { key: "yesterday", label: "Yesterday", description: "24 July 2026, 10:50 am" },
  { key: "this-week", label: "Earlier this week", description: "22 July 2026, 6:12 pm" },
  { key: "custom", label: "Pick a date & time", description: "Choose from the calendar" },
];

export const recordDetailIcons = {
  category: "tag",
  wallet: "wallet",
  date: "recurring",
  note: "note",
  tags: "tag",
  recurring: "recurring",
  fromWallet: "bank",
  toWallet: "wallet",
} as const;
