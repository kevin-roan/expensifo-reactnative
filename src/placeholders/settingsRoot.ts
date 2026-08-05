/**
 * Copy for the settings root and the customization screen. Static strings
 * only — these screens never compute, count or format anything.
 */
import type { IconName } from "@/components/ui";

export type SettingRowCopy = {
  title: string;
  subtitle?: string;
  icon: IconName;
};

export const settingsCopy = {
  screenTitle: "Settings",
  appGroupTitle: "App",
  dataGroupTitle: "Data",
  aboutGroupTitle: "About",
  versionValue: "1.0.0",
};

export const settingsRows = {
  customization: {
    title: "Customization",
    subtitle: "Visual settings and more",
    icon: "tools",
  },
  currencies: {
    title: "Currencies",
    subtitle: "Manage your currencies and conversion rates",
    icon: "world",
  },
  recurring: {
    title: "Recurrent Records",
    subtitle: "View or delete recurrent records",
    icon: "recurring",
  },
  tags: { title: "Tags", subtitle: "Manage your existing tags", icon: "tag" },
  profiles: { title: "Profiles", subtitle: "Switch between your profiles", icon: "people" },
  backup: { title: "Backup", subtitle: "Create backup and change settings", icon: "refresh" },
  csvImport: {
    title: "Import from CSV",
    subtitle: "Import records from a CSV file or clipboard",
    icon: "note",
  },
  info: { title: "Info", subtitle: "Privacy policy and credits", icon: "books" },
  support: {
    title: "Support",
    subtitle: "Get help, give feedback, or contribute",
    icon: "feedback",
  },
  version: { title: "Version", icon: "star" },
} satisfies Record<string, SettingRowCopy>;

export const eraseDataCopy = {
  title: "Delete",
  description: "Delete all the data stored on this device. There is no way back.",
  actionLabel: "Delete all the data",
  sheetTitle: "Delete all the data?",
  sheetBody:
    "All records, wallets, categories and tags will be removed permanently from this device.",
  cancelLabel: "Cancel",
  confirmLabel: "Delete",
};

export const customizationCopy = {
  screenTitle: "Customization",
  localizationGroupTitle: "Localization",
  appearanceGroupTitle: "Appearance",
  numbersGroupTitle: "Number & Formatting",
  homepageGroupTitle: "Homepage settings",
  statisticsGroupTitle: "Statistics",
  additionalGroupTitle: "Additional settings",
  themeSheetTitle: "Theme style",
};

export const customizationRows = {
  language: { title: "Language", subtitle: "Select the app language", icon: "world" },
  firstDay: {
    title: "First day of week",
    subtitle: "Select the first day of the week",
    icon: "star",
  },
  dateFormat: { title: "Date format", subtitle: "Select the date format", icon: "note" },
  themeStyle: { title: "Theme style", subtitle: "Select the app theme style", icon: "design" },
  hideHomepageImage: {
    title: "Remove the homepage image",
    subtitle: "Hide the illustration on an empty homepage",
    icon: "home",
  },
  decimalDigits: {
    title: "Decimal digits",
    subtitle: "Select the number of decimal digits",
    icon: "cash",
  },
  decimalSeparator: {
    title: "Decimal separator",
    subtitle: "Select the decimal separator",
    icon: "note",
  },
  groupSeparator: {
    title: "Grouping separator",
    subtitle: "Select the grouping separator",
    icon: "note",
  },
  autoDecimalInput: {
    title: "Auto decimal input",
    subtitle: "Typing 5 becomes 0.05",
    icon: "keyboard",
  },
  symbolPosition: {
    title: "Currency symbol position",
    subtitle: "Place the symbol before or after the amount",
    icon: "world",
  },
  showCurrencySymbol: {
    title: "Show currency symbol",
    subtitle: "Prefix amounts with the symbol",
    icon: "cash",
  },
  homepageInterval: {
    title: "Homepage time interval",
    subtitle: "Range summarised on the home tab",
    icon: "home",
  },
  overviewInterval: {
    title: "Overview time interval",
    subtitle: "Define what to summarize",
    icon: "chartPie",
  },
  showNotes: {
    title: "Show records' notes on the homepage",
    subtitle: "Number of rows to display",
    icon: "note",
  },
  showTags: {
    title: "Visualise tags in the main page",
    subtitle: "Show or hide tags in the record list",
    icon: "tag",
  },
  showWalletName: {
    title: "Visualise wallet name in the main page",
    subtitle: "Show or hide the wallet on each row",
    icon: "wallet",
  },
  showFutureRecurrent: {
    title: "Show future recurrent records",
    subtitle: "Include upcoming patterns in the list",
    icon: "recurring",
  },
  pieChartSlices: {
    title: "Number of categories in pie chart",
    subtitle: "How many categories to be displayed",
    icon: "chartPie",
  },
  keyboard: {
    title: "Amount input keyboard type",
    subtitle: "In-app numeric pad or system keyboard",
    icon: "keyboard",
  },
  restoreWalletAmount: {
    title: "Restore wallet amount on record deletion",
    subtitle: "Give the amount back to the wallet",
    icon: "refresh",
  },
} satisfies Record<string, SettingRowCopy>;

export const customizationValues = {
  language: "English",
  firstDay: "Monday",
  dateFormat: "dd/MM/yyyy",
  themeStyle: "System",
  decimalDigits: "2",
  decimalSeparator: ".",
  groupSeparator: ",",
  symbolPosition: "Left",
  homepageInterval: "This month",
  overviewInterval: "This month",
  pieChartSlices: "6",
  keyboard: "In-app keyboard",
};

export const customizationPreview = {
  title: "Preview",
  caption: "How amounts and dates will read",
  amountLabel: "$1,234.56",
  dateLabel: "Monday, 15 July 2023",
  recordTitle: "Groceries",
  walletLabel: "Visa Card",
};
