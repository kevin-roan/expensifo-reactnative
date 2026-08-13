/**
 * A dependency-free CSV reader.
 *
 * The app ships without a file picker, so the import source is text the user
 * pasted. That text can come from any spreadsheet or bank export, which is why
 * the delimiter is sniffed rather than configured and why amounts and dates go
 * through deliberately forgiving heuristics: the same column may hold
 * "1.234,56", "(1234.56)" or "$1,234.56" depending on where it was produced.
 *
 * Nothing here touches the database or the UI — every function is pure.
 */

import { zonedFields } from "@/lib/intl";

/** One parsed data row, keyed by header name. Values are always strings. */
export type CsvRow = Record<string, string>;

export type CsvParseResult = {
  headers: string[];
  rows: CsvRow[];
};

const DELIMITERS = [",", ";", "\t"] as const;
const SNIFF_LENGTH = 4096;
const DEFAULT_DELIMITER = ",";

/**
 * The delimiter that occurs most often in the first few kilobytes. Ties fall
 * back to the comma, as does a sample containing none of the candidates.
 */
export function detectDelimiter(text: string): string {
  const sample = text.length > SNIFF_LENGTH ? text.slice(0, SNIFF_LENGTH) : text;

  let best = DEFAULT_DELIMITER;
  let bestCount = 0;
  for (const candidate of DELIMITERS) {
    let count = 0;
    for (const character of sample) if (character === candidate) count += 1;
    // Strictly greater, so the earlier (comma-first) candidate wins a tie.
    if (count > bestCount) {
      best = candidate;
      bestCount = count;
    }
  }
  return bestCount > 0 ? best : DEFAULT_DELIMITER;
}

/**
 * RFC 4180 field splitting. A double quote is only special at the start of a
 * field — `12"` in the middle of a value is data, not an opening quote — and a
 * doubled quote inside a quoted field is one literal quote.
 */
function splitRecords(text: string, delimiter: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character !== '"') {
        field += character;
      } else if (text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = false;
      }
      continue;
    }

    if (character === '"' && field.trim() === "") {
      quoted = true;
      field = "";
    } else if (character === delimiter) {
      record.push(field);
      field = "";
    } else if (character === "\n") {
      record.push(field);
      field = "";
      records.push(record);
      record = [];
    } else {
      field += character;
    }
  }

  record.push(field);
  records.push(record);
  return records;
}

/**
 * Header names have to be unique and non-empty: they are the keys every row is
 * stored under, and a collision would silently drop a column. Trailing empty
 * headers — the artefact of a line ending in the delimiter — are dropped.
 */
function normaliseHeaders(cells: readonly string[]): string[] {
  const trimmed = cells.map((cell) => cell.trim());
  while (trimmed.length > 0 && trimmed[trimmed.length - 1] === "") trimmed.pop();

  const seen = new Set<string>();
  return trimmed.map((name, index) => {
    const base = name === "" ? `Column ${index + 1}` : name;
    let candidate = base;
    let suffix = 2;
    while (seen.has(candidate)) {
      candidate = `${base} (${suffix})`;
      suffix += 1;
    }
    seen.add(candidate);
    return candidate;
  });
}

/**
 * Parses pasted CSV text. Short rows are padded with empty strings and long
 * ones truncated, so every row carries exactly one entry per header; blank
 * lines disappear. Cells are never coerced to numbers — an account number with
 * leading zeroes has to survive the trip.
 */
export function parseCsv(text: string): CsvParseResult {
  let content = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  content = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (content.trim() === "") return { headers: [], rows: [] };

  const records = splitRecords(content, detectDelimiter(content));
  if (records.length === 0) return { headers: [], rows: [] };

  const headers = normaliseHeaders(records[0]);
  if (headers.length === 0) return { headers: [], rows: [] };

  const rows: CsvRow[] = [];
  for (let index = 1; index < records.length; index += 1) {
    const cells = records[index];
    if (cells.every((cell) => cell.trim() === "")) continue;

    const row: CsvRow = {};
    for (let column = 0; column < headers.length; column += 1) {
      row[headers[column]] = column < cells.length ? cells[column].trim() : "";
    }
    rows.push(row);
  }

  return { headers, rows };
}

/* ------------------------------------------------------------------ money */

/** Digits with at most one decimal point, optionally signed. */
const NUMERIC = /^[-+]?(\d+\.?\d*|\.\d+)$/;

function toNumber(clean: string): number | null {
  if (!NUMERIC.test(clean)) return null;
  const parsed = Number(clean);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Reads a monetary cell, guessing which separator is decimal.
 *
 * Accounting notation wraps a negative amount in parentheses. Any non-numeric
 * glyphs and spaces are discarded. When both separators appear the LAST one is the
 * decimal point; when only one appears the decision falls to how many digits
 * follow it and how often it occurs, which is what tells "1,50" (one and a
 * half) from "1,500" (fifteen hundred).
 */
export function parseMoney(value: string | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const text = value.trim();
  if (text === "") return null;

  if (text.startsWith("(") && text.endsWith(")")) {
    const inner = text.slice(1, -1).trim().replace(/[^\d,.-]/g, "");
    return inner === "" ? null : parseMoney(`-${inner}`);
  }

  let clean = text.replace(/[^\d,.-]/g, "");
  if (clean === "") return null;

  const lastComma = clean.lastIndexOf(",");
  const lastDot = clean.lastIndexOf(".");

  if (lastComma !== -1 && lastDot !== -1) {
    clean =
      lastDot > lastComma
        ? clean.replace(/,/g, "")
        : clean.replace(/\./g, "").replace(/,/g, ".");
  } else if (lastComma !== -1) {
    const isDecimal = clean.length - lastComma <= 3 && clean.indexOf(",") === lastComma;
    clean = isDecimal ? clean.replace(/,/g, ".") : clean.replace(/,/g, "");
  } else if (lastDot !== -1) {
    const isThousands = clean.length - lastDot > 3 || clean.indexOf(".") !== lastDot;
    if (isThousands) clean = clean.replace(/\./g, "");
  }

  return toNumber(clean);
}

/* ------------------------------------------------------------------- dates */

/**
 * The formats tried, in order. `dd/MM` comes before `MM/dd` deliberately: an
 * ambiguous "05/08/2026" is read the way most of the world writes it, and an
 * American "12/31/2026" still falls through to the next pattern because day 31
 * fails validation under `dd/MM`.
 */
const DATE_FORMATS = [
  "yyyy-MM-dd HH:mm:ss",
  "dd/MM/yyyy HH:mm:ss",
  "MM/dd/yyyy HH:mm:ss",
  "dd-MM-yyyy HH:mm:ss",
  "dd.MM.yyyy HH:mm:ss",
  "yyyy/MM/dd HH:mm:ss",
  "yyyy-MM-dd",
  "dd/MM/yyyy",
  "MM/dd/yyyy",
  "dd-MM-yyyy",
  "dd.MM.yyyy",
  "yyyy/MM/dd",
  "yyyyMMdd",
] as const;

/** Below this a bare timestamp is seconds rather than milliseconds. */
const SECONDS_CEILING = 10_000_000_000;

/** How far `timeZone` runs ahead of UTC at the given instant, in ms. */
function zoneOffset(instant: number, timeZone: string): number {
  const f = zonedFields(new Date(instant), timeZone);
  const asUtc = Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second);
  return asUtc - instant;
}

/**
 * Turns wall-clock calendar fields into an instant, reading them as local time
 * in `timeZone`. The offset is applied twice because the offset itself depends
 * on the instant: the first pass lands close enough to pick the right side of
 * a daylight-saving transition, the second corrects for it.
 */
function epochFromWallClock(
  fields: readonly [number, number, number, number, number, number],
  timeZone: string,
): number {
  const [year, month, day, hour, minute, second] = fields;
  const naive = Date.UTC(year, month - 1, day, hour, minute, second);
  try {
    const firstPass = naive - zoneOffset(naive, timeZone);
    return naive - zoneOffset(firstPass, timeZone);
  } catch {
    // An unusable zone name falls back to the device's own offset.
    return new Date(year, month - 1, day, hour, minute, second).getTime();
  }
}

/** Splits "2024-01-15 09:30:00" or "2024-01-15T09:30:00" into date and time. */
function splitDateTime(value: string): [string, string] {
  const tIndex = value.indexOf("T");
  if (tIndex !== -1) return [value.slice(0, tIndex), value.slice(tIndex + 1)];
  const spaceIndex = value.indexOf(" ");
  if (spaceIndex !== -1) return [value.slice(0, spaceIndex), value.slice(spaceIndex + 1)];
  return [value, "00:00:00"];
}

/** Slices a separator-less string by the run lengths of the format, e.g. yyyyMMdd. */
function splitByFormat(value: string, format: string): string[] {
  const result: string[] = [];
  let position = 0;
  let index = 0;
  while (index < format.length) {
    const character = format[index];
    let end = index;
    while (end < format.length && format[end] === character) end += 1;
    const length = Math.min(Math.max(end - index, 0), Math.max(value.length - position, 0));
    result.push(value.slice(position, position + length));
    position += length;
    index = end;
  }
  return result;
}

/** Reads the date half according to the field ORDER the format declares. */
function splitDate(text: string, format: string): [number, number, number] | null {
  const yearAt = format.indexOf("y");
  const monthAt = format.indexOf("M");
  const dayAt = format.indexOf("d");
  if (yearAt === -1 || monthAt === -1 || dayAt === -1) return null;

  let parts = text.split(/[/\-.]/);
  if (parts.length === 1 && text.length >= 6 && !/[^a-zA-Z]/.test(format)) {
    parts = splitByFormat(text, format);
  }
  if (parts.length < 3) return null;

  const order: ["y" | "m" | "d", number][] = [
    ["y", yearAt],
    ["m", monthAt],
    ["d", dayAt],
  ];
  order.sort((a, b) => a[1] - b[1]);

  let year = 0;
  let month = 0;
  let day = 0;
  for (let index = 0; index < 3; index += 1) {
    const raw = parts[index];
    if (!/^\d+$/.test(raw)) return null;
    const parsed = Number.parseInt(raw, 10);
    if (order[index][0] === "y") year = parsed >= 100 ? parsed : 2000 + parsed;
    else if (order[index][0] === "m") month = parsed;
    else day = parsed;
  }

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return [year, month, day];
}

function parseWithFormat(value: string, format: string, timeZone: string): number | null {
  const [datePart, timePart] = splitDateTime(value);
  const date = splitDate(datePart, format);
  if (date === null) return null;

  const timeFields = timePart.split(":");
  const readTime = (index: number): number => {
    const raw = timeFields[index];
    if (raw === undefined) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  return epochFromWallClock(
    [date[0], date[1], date[2], readTime(0), readTime(1), readTime(2)],
    timeZone,
  );
}

/**
 * Reads a date cell into an epoch instant, or null when nothing recognises it.
 *
 * Named formats are tried first so that "20240115" is a date rather than a
 * timestamp; only then is a bare number read as Unix time, and only then does
 * native parsing get a turn. Values that carry no zone are wall-clock readings
 * and are anchored in `timeZone`, never in UTC.
 */
export function parseDateValue(
  value: string | null | undefined,
  timeZone: string,
): number | null {
  if (value === null || value === undefined) return null;
  const text = value.trim();
  if (text === "") return null;

  for (const format of DATE_FORMATS) {
    const parsed = parseWithFormat(text, format, timeZone);
    if (parsed !== null) return parsed;
  }

  if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(text)) {
    const numeric = Number(text);
    if (Number.isFinite(numeric)) {
      return Math.round(numeric < SECONDS_CEILING ? numeric * 1000 : numeric);
    }
  }

  const native = new Date(text);
  if (!Number.isNaN(native.getTime())) {
    return epochFromWallClock(
      [
        native.getFullYear(),
        native.getMonth() + 1,
        native.getDate(),
        native.getHours(),
        native.getMinutes(),
        native.getSeconds(),
      ],
      timeZone,
    );
  }

  return null;
}
