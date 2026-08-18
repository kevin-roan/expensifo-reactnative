/**
 * Writing records back out as CSV.
 *
 * The shape mirrors the reference application's export so a file produced here
 * opens in the same spreadsheets and re-imports through the same wizard, with
 * two deliberate departures, both noted at their column below: this build has
 * no wallets, and tags are joined with a separator the importer actually
 * splits on.
 *
 * Pure module: it takes domain values and returns a string. No database, no
 * filesystem, no formatting preferences — an exported figure is the stored
 * number, not the number as a screen would show it.
 */

import type { CategoryKind } from "@/db/enums";

import { isoInZone } from "./zone";

/**
 * The header row, in order. `wallet` is absent because this build has no
 * wallets; every other name matches the reference byte for byte.
 */
export const CSV_EXPORT_COLUMNS = [
  "title",
  "value",
  "datetime",
  "category_name",
  "category_type",
  "description",
  "tags",
] as const;

/** A record as the exporter needs it — the domain model, nothing formatted. */
export type CsvExportRecord = {
  title: string | null;
  /** Signed: negative for an expense, positive for income. */
  value: number;
  utcDate: Date;
  /** The IANA zone the record was entered in. */
  timezone: string;
  categoryName: string | null;
  categoryKind: CategoryKind | null;
  description: string | null;
  tags: readonly string[];
};

const DELIMITER = ",";
/** RFC 4180 says CRLF, and it is what Excel on Windows needs to see rows. */
const EOL = "\r\n";

/**
 * Tags are joined with a semicolon rather than the reference's colon.
 *
 * The reference writes `a:b` but its importer only ever split on `,` and `;`,
 * so its own export could not round-trip. Writing `;` fixes that here, and
 * `splitTags` still accepts `:` so a file from the reference reads correctly.
 */
const TAG_SEPARATOR = ";";

/** Fields are quoted only when they must be — the reference's converter agrees. */
export function escapeCsvField(value: string): string {
  if (!/["\r\n]/.test(value) && !value.includes(DELIMITER)) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

export function csvLine(cells: readonly string[]): string {
  return cells.map(escapeCsvField).join(DELIMITER);
}

/** The reference writes the kind as a capitalised word, not the enum's code. */
function categoryTypeLabel(kind: CategoryKind | null): string {
  return kind === "income" ? "Income" : "Expense";
}

/**
 * A record's amount as written: the stored signed number, with a full stop for
 * a decimal point and no grouping, whatever the user's display preferences say.
 */
function amountCell(value: number): string {
  return Number.isFinite(value) ? String(value) : "0";
}

function recordCells(record: CsvExportRecord): string[] {
  return [
    record.title ?? "",
    amountCell(record.value),
    isoInZone(record.utcDate, record.timezone),
    record.categoryName ?? "",
    categoryTypeLabel(record.categoryKind),
    record.description ?? "",
    record.tags.join(TAG_SEPARATOR),
  ];
}

/**
 * The whole document, header first. An empty list still produces the header,
 * so the file is always readable rather than zero bytes. No byte-order mark:
 * the importer strips one but nothing requires it, and a BOM breaks naive
 * readers that would otherwise cope.
 */
export function buildRecordsCsv(records: readonly CsvExportRecord[]): string {
  const lines = [csvLine([...CSV_EXPORT_COLUMNS])];
  for (const record of records) lines.push(csvLine(recordCells(record)));
  return `${lines.join(EOL)}${EOL}`;
}

/**
 * A domain record flattened onto the exporter's shape.
 *
 * Declared structurally rather than against `repositories/records`, so this
 * module keeps taking values instead of depending on the layer above it. Both
 * export paths — the records tab's filtered set and the backup screen's whole
 * database — map through here, so the two can never drift apart.
 */
export function toCsvExportRecord(record: {
  title: string | null;
  value: number;
  utcDate: Date;
  timezone: string;
  description: string | null;
  tags: readonly string[];
  category: { name: string; kind: CategoryKind } | null;
}): CsvExportRecord {
  return {
    title: record.title,
    value: record.value,
    utcDate: record.utcDate,
    timezone: record.timezone,
    categoryName: record.category?.name ?? null,
    categoryKind: record.category?.kind ?? null,
    description: record.description,
    tags: record.tags,
  };
}
