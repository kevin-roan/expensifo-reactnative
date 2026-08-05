import type { SelectOption } from "@/models";

/** Copy and datasets for the CSV import wizard. UI-only placeholders. */

export const csvStepLabels = ["File", "Columns", "Preview", "Done"];

export const csvStepCopy = {
  prefix: "Step",
  joiner: "of",
  separator: " · ",
};

export const csvImportCopy = {
  title: "Import CSV",
  dropTitle: "Choose a CSV file",
  dropCaption:
    "Supported formats are .csv, .tsv and .txt up to 5 MB. Amounts may use a comma or a dot.",
  browseLabel: "Browse files",
  optionsGroupTitle: "Import options",
  walletRowTitle: "Target wallet",
  delimiterRowTitle: "Delimiter",
  headerRowTitle: "First row is a header",
  headerRowSubtitle: "Use row one for the column names",
  skipDuplicatesTitle: "Skip duplicates",
  skipDuplicatesSubtitle: "Ignore rows that already exist",
  continueLabel: "Continue",
  walletSheetTitle: "Target wallet",
  delimiterSheetTitle: "Delimiter",
};

export const csvSelectedFile = {
  name: "revolut-statement-jul.csv",
  sizeLabel: "412 rows · 38 KB",
};

export const csvDelimiterOptions: SelectOption[] = [
  { key: "comma", label: "Comma", description: "date,title,amount" },
  { key: "semicolon", label: "Semicolon", description: "date;title;amount" },
  { key: "tab", label: "Tab", description: "date\ttitle\tamount" },
  { key: "pipe", label: "Pipe", description: "date|title|amount" },
];

export const csvMappingCopy = {
  title: "Map columns",
  caption:
    "Match every column in the file to a record field. Columns set to ignore are left out of the import.",
  fieldSheetTitle: "Target field",
  backLabel: "Back",
  previewLabel: "Preview",
};

export const csvPreviewCopy = {
  title: "Preview",
  caption: "412 rows will be imported. Showing the first four as they will be saved.",
  backLabel: "Back",
  importLabel: "Import 412 records",
};

export const csvSummaryCopy = {
  title: "Import complete",
  headline: "412 records imported",
  body: "Everything is in your wallet. Duplicates were left untouched.",
  viewRecordsLabel: "View records",
  doneLabel: "Done",
  statLabels: {
    imported: "Imported",
    skipped: "Skipped",
    duplicates: "Duplicates",
    wallet: "Wallet",
  },
};

export const csvDefaults = {
  walletId: "wal-visa",
  delimiterKey: "comma",
  headerRow: true,
  skipDuplicates: true,
};
