import type {
  BackupEntry,
  Contributor,
  CsvColumnMapping,
  CsvPreviewRow,
  Profile,
  RecurringPattern,
  SelectOption,
  Tag,
} from "@/models";

export const profiles: Profile[] = [
  { id: "prof-1", name: "Personal", initials: "PE", subtitle: "5 wallets · 312 records", active: true },
  { id: "prof-2", name: "Business", initials: "BU", subtitle: "2 wallets · 94 records" },
  { id: "prof-3", name: "Travel 2024", initials: "TR", subtitle: "1 wallet · 41 records" },
];

export const accountSummary = {
  name: "Kevin Roan",
  initials: "KR",
  email: "kevin@expensifo.app",
  planLabel: "Free plan",
  memberSinceLabel: "Member since Jan 2023",
};

export const tags: Tag[] = [
  { id: "tag-work", name: "Work", usageLabel: "31 records" },
  { id: "tag-family", name: "Family", usageLabel: "22 records" },
  { id: "tag-fun", name: "Fun", usageLabel: "18 records" },
  { id: "tag-trip", name: "Trip", usageLabel: "9 records" },
  { id: "tag-refund", name: "Refundable", usageLabel: "4 records" },
];

export const recurringPatterns: RecurringPattern[] = [
  {
    id: "rec-1",
    title: "Spotify",
    icon: "music",
    categoryName: "Subscription",
    amountLabel: "$4.99",
    direction: "expense",
    periodLabel: "Every month",
    nextOccurrenceLabel: "Next on 15 Aug",
    active: true,
  },
  {
    id: "rec-2",
    title: "Rent",
    icon: "rent",
    categoryName: "Rent",
    amountLabel: "$1,240.00",
    direction: "expense",
    periodLabel: "Every month",
    nextOccurrenceLabel: "Next on 1 Aug",
    active: true,
  },
  {
    id: "rec-3",
    title: "Salary",
    icon: "salary",
    categoryName: "Salary",
    amountLabel: "$4,200.00",
    direction: "income",
    periodLabel: "Every month",
    nextOccurrenceLabel: "Next on 28 Jul",
    active: true,
  },
  {
    id: "rec-4",
    title: "Gym membership",
    icon: "gym",
    categoryName: "Gym",
    amountLabel: "$32.00",
    direction: "expense",
    periodLabel: "Every 3 months",
    nextOccurrenceLabel: "Paused",
    active: false,
  },
];

export const recurringPeriodOptions: SelectOption[] = [
  { key: "daily", label: "Every day" },
  { key: "weekly", label: "Every week" },
  { key: "biweekly", label: "Every 2 weeks" },
  { key: "monthly", label: "Every month" },
  { key: "quarterly", label: "Every 3 months" },
  { key: "yearly", label: "Every year" },
  { key: "custom", label: "Custom interval" },
];

export const themeOptions: SelectOption[] = [
  { key: "system", label: "Follow system" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
];

export const firstDayOptions: SelectOption[] = [
  { key: "monday", label: "Monday" },
  { key: "sunday", label: "Sunday" },
  { key: "saturday", label: "Saturday" },
];

export const homepageIntervalOptions: SelectOption[] = [
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
  { key: "all", label: "All time" },
];

export const overviewIntervalOptions: SelectOption[] = [
  { key: "last30", label: "Last 30 days" },
  { key: "month", label: "Current month" },
  { key: "quarter", label: "Current quarter" },
  { key: "year", label: "Current year" },
];

export const decimalDigitOptions: SelectOption[] = [
  { key: "0", label: "0" },
  { key: "1", label: "1" },
  { key: "2", label: "2" },
];

export const groupSeparatorOptions: SelectOption[] = [
  { key: "comma", label: "1,234.56" },
  { key: "dot", label: "1.234,56" },
  { key: "space", label: "1 234.56" },
];

export const backupRetentionOptions: SelectOption[] = [
  { key: "3", label: "Keep 3 backups" },
  { key: "5", label: "Keep 5 backups" },
  { key: "10", label: "Keep 10 backups" },
  { key: "all", label: "Keep all backups" },
];

export const backupEntries: BackupEntry[] = [
  { id: "bak-1", fileName: "expensifo-2023-07-14.sqlite", sizeLabel: "1.2 MB", createdAtLabel: "14 July 2023, 08:10" },
  { id: "bak-2", fileName: "expensifo-2023-07-07.sqlite", sizeLabel: "1.1 MB", createdAtLabel: "7 July 2023, 08:10" },
  { id: "bak-3", fileName: "expensifo-2023-06-30.sqlite", sizeLabel: "1.1 MB", createdAtLabel: "30 June 2023, 08:10" },
];

export const csvColumns: CsvColumnMapping[] = [
  { id: "csv-1", sourceColumn: "Date", targetField: "Date", sampleValue: "2023-07-15" },
  { id: "csv-2", sourceColumn: "Description", targetField: "Title", sampleValue: "Spotify" },
  { id: "csv-3", sourceColumn: "Amount", targetField: "Amount", sampleValue: "-4.99" },
  { id: "csv-4", sourceColumn: "Category", targetField: "Category", sampleValue: "Subscription" },
  { id: "csv-5", sourceColumn: "Account", targetField: "Wallet", sampleValue: "Visa Card" },
];

export const csvTargetFieldOptions: SelectOption[] = [
  { key: "date", label: "Date" },
  { key: "title", label: "Title" },
  { key: "amount", label: "Amount" },
  { key: "category", label: "Category" },
  { key: "wallet", label: "Wallet" },
  { key: "note", label: "Note" },
  { key: "ignore", label: "Ignore column" },
];

export const csvPreviewHeader = ["Date", "Description", "Amount", "Category"];

export const csvPreviewRows: CsvPreviewRow[] = [
  { id: "row-1", cells: ["2023-07-15", "Spotify", "-4.99", "Subscription"] },
  { id: "row-2", cells: ["2023-07-14", "Copay top up", "-11.32", "Health"] },
  { id: "row-3", cells: ["2023-07-13", "Remittance", "+1340.00", "Salary"] },
  { id: "row-4", cells: ["2023-07-12", "UI8", "-188.00", "Subscription"] },
];

export const csvImportSummary = {
  importedLabel: "412 records imported",
  skippedLabel: "7 rows skipped",
  duplicateLabel: "3 duplicates ignored",
  walletLabel: "Visa Card",
};

export const keyboardSettings = {
  previewAmountLabel: "$1,240.00",
  options: [
    { key: "in-app", label: "In-app keyboard", description: "Custom numeric pad with a calculator" },
    { key: "system", label: "System keyboard", description: "Use the native numeric keyboard" },
  ] as SelectOption[],
};

export const contributors: Contributor[] = [
  { id: "con-1", name: "Kevin Roan", initials: "KR", roleLabel: "Maintainer" },
  { id: "con-2", name: "A. Sharma", initials: "AS", roleLabel: "Design" },
  { id: "con-3", name: "M. Fischer", initials: "MF", roleLabel: "Translations" },
  { id: "con-4", name: "L. Rossi", initials: "LR", roleLabel: "Android" },
  { id: "con-5", name: "T. Nguyen", initials: "TN", roleLabel: "iOS" },
];

export const feedbackTopics: SelectOption[] = [
  { key: "bug", label: "Report a bug" },
  { key: "idea", label: "Suggest a feature" },
  { key: "translation", label: "Translation issue" },
  { key: "other", label: "Something else" },
];

export const appInfo = {
  versionLabel: "Version 1.0.0 (100)",
  licenseLabel: "GPL-3.0",
  websiteLabel: "expensifo.app",
};

