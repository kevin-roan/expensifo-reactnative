/** Every string the record editor renders. Kept in one place, never inline. */
export const editorCopy = {
  createTitle: "Add record",
  editTitle: "Edit record",
  patternTitle: "Edit recurring record",
  viewTitle: "View record",
  selectCategoryTitle: "Select the category",

  orderBy: "Order by",
  makeDefault: "Make it default",
  apply: "Apply",
  sortLastUsed: "Last Used",
  sortAlphabetical: "Name (Alphabetically)",
  sortMostUsed: "Most Used",
  sortOriginal: "Original Order",

  save: "Save",
  cancel: "Cancel",
  clear: "Clear",
  done: "Done",
  delete: "Delete",

  yes: "Yes",
  no: "No",

  deleteTitle: "Critical action",
  deleteMessage: "Do you really want to delete this record?",
  deletePatternMessage: "Do you really want to delete this recurrent record?",

  amountLabel: "Amount",
  amountPlaceholder: "0",
  titleLabel: "Record name",
  titlePlaceholder: "Add a name",
  noteLabel: "Note",
  notePlaceholder: "Add a note",

  categoryLabel: "Category",
  categoryPlaceholder: "Choose a category",
  noDestination: "No transfer",

  dateLabel: "Date",
  dateSheetTitle: "Select date",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  timeLabel: "Time",
  timeSheetTitle: "Select time",
  hourLabel: "Hour",
  minuteLabel: "Minute",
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

  emptyCategories: "No categories yet",
  emptyCategoriesHint: "Add one from the Categories tab first.",
  loading: "Loading…",

  saveFailedTitle: "The record was not saved",
  deleteFailedTitle: "The record was not deleted",
  writeFailed: "The database refused the change.",
  loadFailedTitle: "This record could not be opened",
  loadFailedHint: "The database could not be read.",
  retry: "Try again",
} as const;

/** What the keypad's glyph keys are called out loud. */
export const keypadCopy = {
  settings: "Keyboard settings",
  decimal: "Decimal separator",
  backspace: "Delete last digit",
  toggleSign: "Switch between expense and income",
  hide: "Hide the keypad",
} as const;

export const categoryTypeSegments = [
  { key: "expense", label: "Expenses" },
  { key: "income", label: "Income" },
];
