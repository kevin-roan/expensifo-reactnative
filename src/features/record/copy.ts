/** Every string the record editor renders. Kept in one place, never inline. */
export const editorCopy = {
  createTitle: "Add record",
  editTitle: "Edit record",
  patternTitle: "Edit recurring record",
  selectCategoryTitle: "Select category",
  searchPlaceholder: "Search categories",

  save: "Save",
  cancel: "Cancel",
  clear: "Clear",
  done: "Done",
  delete: "Delete",

  deleteTitle: "Critical action",
  deleteMessage: "Do you really want to delete this record?",
  deletePatternMessage:
    "Do you really want to delete this recurring record? Records already created are kept; only future occurrences are removed.",

  amountLabel: "Amount",
  amountPlaceholder: "0",
  titleLabel: "Record name",
  titlePlaceholder: "Add a name",
  noteLabel: "Note",
  notePlaceholder: "Add a note",

  categoryLabel: "Category",
  categoryPlaceholder: "Choose a category",
  walletLabel: "Wallet",
  walletSheetTitle: "Select wallet",
  destinationLabel: "Transfer to",
  destinationPlaceholder: "No transfer",
  destinationSheetTitle: "Transfer to wallet",
  noDestination: "No transfer",

  dateLabel: "Date",
  dateSheetTitle: "Select date",
  timeLabel: "Time",
  timeSheetTitle: "Select time",
  addTime: "Add time",
  removeTime: "Remove time",

  repeatLabel: "Repeat",
  notRepeat: "Not repeat",
  periodSheetTitle: "Repeat every",
  customPeriod: "Custom",
  customSheetTitle: "Custom interval",
  customValueLabel: "Every",
  customInvalid: "Enter a number greater than zero",
  endDateLabel: "End date (optional)",
  endDateNotSet: "Not set",

  tagsLabel: "Tags",
  addTags: "Add tags",
  tagSheetTitle: "Add tags",
  tagInputPlaceholder: "Search or add a new tag",
  suggestedTags: "Suggested tags",
  invalidTag: "Tags must be a single word, without spaces or commas.",
  noTags: "No tags applied.",
  noTagsYet: "No tags yet — type one above to create it.",
  noWallets: "No active wallets",

  emptyCategories: "No categories yet",
  emptyCategoriesHint: "Add one from the Categories tab first.",
  loading: "Loading…",
} as const;

export const categoryTypeSegments = [
  { key: "expense", label: "Expenses" },
  { key: "income", label: "Income" },
];
