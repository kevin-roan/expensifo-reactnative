/**
 * Which CSV column feeds which record field, and what that mapping produces.
 *
 * The wizard's third step edits a `CsvMapping`; its second and fourth steps
 * render what `buildPreview` reports. `mapRow` is the single place a CSV row
 * becomes a record draft, so the preview and the import can never disagree
 * about what would be created.
 *
 * Pure module: no database, no formatting, no side effects. Mappings the user
 * saved by name are persisted by `src/db/repositories/csvImport.ts`
 * (`listSavedMappings` / `saveMapping` / `deleteSavedMapping`), which is where
 * the `preferences` row they live in can be reached.
 */

import type { CategoryKind } from "@/db/enums";

import { parseDateValue, parseMoney, type CsvRow } from "./parse";

/** The record fields a column can be pointed at, in wizard display order. */
export const CSV_TARGET_FIELDS = [
  "title",
  "value",
  "datetime",
  "category",
  "description",
  "tags",
  "wallet",
] as const;

export type CsvTargetField = (typeof CSV_TARGET_FIELDS)[number];

/** Without an amount, a date and a category there is no record to create. */
export const CSV_REQUIRED_FIELDS: readonly CsvTargetField[] = [
  "value",
  "datetime",
  "category",
];

export const CSV_FIELD_LABELS: Record<CsvTargetField, string> = {
  title: "Title",
  value: "Amount",
  datetime: "Date/Time",
  category: "Category",
  description: "Description",
  tags: "Tags",
  wallet: "Wallet",
};

/** A column header per field, or null while the field is unmapped. */
export type CsvMapping = Record<CsvTargetField, string | null>;

/** The name a row without a category is filed under. */
export const UNCATEGORIZED = "Uncategorized";

/** What one CSV row would become. The wallet is still a name, not an id. */
export type CsvDraftRecord = {
  title: string | null;
  /** Signed as the CSV had it; the sign decides the category kind. */
  value: number;
  utcDate: Date;
  categoryName: string;
  categoryKind: CategoryKind;
  description: string | null;
  tags: string[];
  walletName: string | null;
};

export type CsvDateRange = { earliest: Date; latest: Date };

export type CsvPreview = {
  totalParsableRows: number;
  unparseableRows: number;
  uniqueCategories: string[];
  uniqueTags: string[];
  uniqueWallets: string[];
  dateRange: CsvDateRange | null;
  warnings: string[];
};

export function emptyMapping(): CsvMapping {
  return {
    title: null,
    value: null,
    datetime: null,
    category: null,
    description: null,
    tags: null,
    wallet: null,
  };
}

/** Coerces anything read back from storage into a well-formed mapping. */
export function normaliseMapping(value: unknown): CsvMapping {
  const mapping = emptyMapping();
  if (typeof value !== "object" || value === null) return mapping;
  const source = value as Partial<Record<string, unknown>>;
  for (const field of CSV_TARGET_FIELDS) {
    const column = source[field];
    if (typeof column === "string" && column !== "") mapping[field] = column;
  }
  return mapping;
}

export function hasRequiredMapping(mapping: CsvMapping): boolean {
  return CSV_REQUIRED_FIELDS.every((field) => mapping[field] !== null);
}

/** Drops a column from whichever field held it — a column maps to one field. */
export function setMappedColumn(
  mapping: CsvMapping,
  field: CsvTargetField,
  column: string | null,
): CsvMapping {
  const next = { ...mapping };
  if (column !== null) {
    for (const other of CSV_TARGET_FIELDS) {
      if (other !== field && next[other] === column) next[other] = null;
    }
  }
  next[field] = column;
  return next;
}

/* ---------------------------------------------------------------- automap */

/**
 * Guesses the mapping from the header names.
 *
 * Title and category demand an exact name so that a "category_id" column does
 * not masquerade as the category. The rest match on a substring, scanning the
 * COLUMNS left to right rather than the candidates: with headers
 * `["Amount", "Value"]` the first column wins even though "value" is the later
 * candidate, which is what a reader expects from a left-to-right file.
 */
export function autoMap(headers: readonly string[]): CsvMapping {
  const lower = headers.map((header) => header.toLowerCase());

  const findExact = (candidates: readonly string[]): string | null => {
    for (const candidate of candidates) {
      const index = lower.indexOf(candidate);
      if (index !== -1) return headers[index];
    }
    return null;
  };

  const findContaining = (candidates: readonly string[]): string | null => {
    for (let index = 0; index < lower.length; index += 1) {
      for (const candidate of candidates) {
        if (lower[index].includes(candidate)) return headers[index];
      }
    }
    return null;
  };

  return {
    title: findExact(["title", "name"]),
    value: findContaining(["money", "amount", "value"]),
    datetime: findContaining(["date", "time", "timestamp"]),
    category: findExact(["category", "categoria"]),
    description: findContaining(["description", "note", "memo"]),
    tags: findContaining(["tags", "tag", "labels"]),
    wallet: findContaining(["wallet", "account"]),
  };
}

/* ------------------------------------------------------------- row mapping */

function cell(row: CsvRow, column: string | null): string | null {
  if (column === null) return null;
  const value = row[column];
  if (value === undefined) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

/** Tags arrive as one cell, separated by semicolons or commas. */
export function splitTags(raw: string | null | undefined): string[] {
  if (raw === null || raw === undefined) return [];
  return raw
    .split(/[;,]/)
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

/**
 * Turns one row into a draft, or null when the amount or the date is
 * unreadable — those two are the only things that can invalidate a row.
 *
 * The category KIND comes from the sign of the amount, never from a column: a
 * negative figure is an expense, anything else income. That is the same rule
 * the rest of the app applies in reverse when it re-derives a record's sign.
 */
export function mapRow(
  row: CsvRow,
  mapping: CsvMapping,
  timeZone: string,
): CsvDraftRecord | null {
  const value = parseMoney(cell(row, mapping.value));
  const instant = parseDateValue(cell(row, mapping.datetime), timeZone);
  if (value === null || instant === null) return null;

  return {
    title: cell(row, mapping.title),
    value,
    utcDate: new Date(instant),
    categoryName: cell(row, mapping.category) ?? UNCATEGORIZED,
    categoryKind: value < 0 ? "expense" : "income",
    description: cell(row, mapping.description),
    tags: splitTags(cell(row, mapping.tags)),
    walletName: cell(row, mapping.wallet),
  };
}

/** Every draft the rows would produce, in file order. */
export function mapRows(
  rows: readonly CsvRow[],
  mapping: CsvMapping,
  timeZone: string,
): CsvDraftRecord[] {
  const drafts: CsvDraftRecord[] = [];
  for (const row of rows) {
    const draft = mapRow(row, mapping, timeZone);
    if (draft !== null) drafts.push(draft);
  }
  return drafts;
}

const byName = (a: string, b: string): number => a.localeCompare(b);

/** What the import would do, without doing any of it. */
export function buildPreview(
  rows: readonly CsvRow[],
  mapping: CsvMapping,
  timeZone: string,
): CsvPreview {
  const categories = new Set<string>();
  const tags = new Set<string>();
  const wallets = new Set<string>();

  let parsable = 0;
  let unparseable = 0;
  let earliest: number | null = null;
  let latest: number | null = null;

  for (const row of rows) {
    const draft = mapRow(row, mapping, timeZone);
    if (draft === null) {
      unparseable += 1;
      continue;
    }

    parsable += 1;
    categories.add(draft.categoryName);
    for (const tag of draft.tags) tags.add(tag);
    if (draft.walletName !== null) wallets.add(draft.walletName);

    const instant = draft.utcDate.getTime();
    if (earliest === null || instant < earliest) earliest = instant;
    if (latest === null || instant > latest) latest = instant;
  }

  const warnings: string[] = [];
  if (!hasRequiredMapping(mapping)) {
    warnings.push("Amount, Date/Time and Category columns must be mapped to import.");
  }
  if (unparseable > 0) {
    warnings.push(`${unparseable} row(s) could not be parsed and will be skipped.`);
  }
  if (parsable === 0) {
    warnings.push("No records can be imported with the current mapping.");
  }

  return {
    totalParsableRows: parsable,
    unparseableRows: unparseable,
    uniqueCategories: [...categories].sort(byName),
    uniqueTags: [...tags].sort(byName),
    uniqueWallets: [...wallets].sort(byName),
    dateRange:
      earliest === null || latest === null
        ? null
        : { earliest: new Date(earliest), latest: new Date(latest) },
    warnings,
  };
}
