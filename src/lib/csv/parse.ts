/**
 * A dependency-free CSV reader.
 *
 * The source is a file the user picked or text they pasted, and either can come
 * from any spreadsheet or bank export. That is why the delimiter is sniffed
 * rather than configured and why amounts and dates go through deliberately
 * forgiving heuristics: the same column may hold "1.234,56", "(1234.56)",
 * "1234.56-" or "$1,234.56" depending on where it was produced.
 *
 * Nothing here touches the database or the UI — every function is pure.
 */

import { epochFromWallClock } from "./zone";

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
 * The delimiter that occurs most often in the first few kilobytes.
 *
 * Only occurrences OUTSIDE a quoted field are counted. A semicolon-delimited
 * export whose description column is full of commas — the common European
 * bank statement — would otherwise be read as comma-delimited and collapse into
 * one unusable column. Ties fall back to the comma, as does a sample containing
 * none of the candidates.
 */
export function detectDelimiter(text: string): string {
  const sample = text.length > SNIFF_LENGTH ? text.slice(0, SNIFF_LENGTH) : text;

  const counts = new Map<string, number>(DELIMITERS.map((d) => [d as string, 0]));
  let quoted = false;
  for (let index = 0; index < sample.length; index += 1) {
    const character = sample[index];
    if (character === '"') {
      // A doubled quote inside a quoted field is an escape, not a boundary.
      if (quoted && sample[index + 1] === '"') index += 1;
      else quoted = !quoted;
      continue;
    }
    if (quoted) continue;
    const seen = counts.get(character);
    if (seen !== undefined) counts.set(character, seen + 1);
  }

  let best = DEFAULT_DELIMITER;
  let bestCount = 0;
  for (const candidate of DELIMITERS) {
    const count = counts.get(candidate) ?? 0;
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

  // A file ending in a newline has already pushed its last record; pushing
  // again would append a phantom row holding one empty cell.
  if (field !== "" || record.length > 0) {
    record.push(field);
    records.push(record);
  }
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
 * Accounting notation wraps a negative amount in parentheses, and a good many
 * European bank exports put the minus AFTER the figure ("1.234,56-"); both are
 * normalised to a leading sign before anything else happens. Any remaining
 * non-numeric glyphs and spaces are discarded. When both separators appear the
 * LAST one is the decimal point; when only one appears the decision falls to
 * how many digits follow it and how often it occurs, which is what tells
 * "1,50" (one and a half) from "1,500" (fifteen hundred).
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

  // A single sign, leading or trailing, is the amount's. Anything else — a
  // second minus, or one in the middle as in a date — is not a number at all.
  const minusCount = clean.length - clean.replace(/-/g, "").length;
  if (minusCount > 1) return null;
  const negative = clean.startsWith("-") || clean.endsWith("-");
  if (minusCount === 1 && !negative) return null;
  clean = clean.replace(/-/g, "");
  if (clean === "") return null;
  if (negative) clean = `-${clean}`;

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

/** Splits "2024-01-15 09:30:00" or "2024-01-15T09:30:00" into date and time. */
function splitDateTime(value: string): [string, string] {
  const tIndex = value.indexOf("T");
  if (tIndex !== -1) return [value.slice(0, tIndex), value.slice(tIndex + 1)];
  const spaceIndex = value.indexOf(" ");
  if (spaceIndex !== -1) return [value.slice(0, spaceIndex), value.slice(spaceIndex + 1)];
  return [value, "00:00:00"];
}

/** A trailing `Z`, `+01:00`, `-0500` or `+02` on the time half. */
const TRAILING_ZONE = /(Z|[+-]\d{2}(?::?\d{2})?)$/i;

/** What is left of the time half once an offset is stripped must still be one. */
const CLOCK = /^\d{1,2}(?::\d{1,2}){0,2}(?:\.\d+)?$/;

/**
 * A whole value that ends in an offset — used only for the native-parse
 * fallback. It insists on a real clock before the sign so that a plain
 * `15-01-2024` cannot be misread as the year `15-01` at offset `-20:24`.
 */
const EXPLICIT_ZONE = /\d:\d{2}(?::\d{2})?(?:\.\d+)?\s*(?:Z|[+-]\d{2}:?\d{2})$/i;

/**
 * Splits an explicit UTC offset off the time half, in minutes ahead of UTC.
 *
 * A value that states its own offset is NOT a wall-clock reading, and anchoring
 * it in the device's zone would move it by hours. `null` means the value said
 * nothing, which is the only case the caller may treat as local time.
 */
function splitZone(timePart: string): { time: string; offsetMinutes: number | null } {
  const trimmed = timePart.trim();
  const match = TRAILING_ZONE.exec(trimmed);
  if (match === null) return { time: trimmed, offsetMinutes: null };

  const marker = match[1];
  const time = trimmed.slice(0, trimmed.length - marker.length).trim();
  // "12-31" is a date fragment, not a clock at offset -31 minutes.
  if (!CLOCK.test(time)) return { time: trimmed, offsetMinutes: null };
  if (marker.toUpperCase() === "Z") return { time, offsetMinutes: 0 };

  const sign = marker[0] === "-" ? -1 : 1;
  const digits = marker.slice(1).replace(":", "");
  const hours = Number.parseInt(digits.slice(0, 2), 10);
  const minutes = digits.length > 2 ? Number.parseInt(digits.slice(2, 4), 10) : 0;
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return { time: trimmed, offsetMinutes: null };
  }
  return { time, offsetMinutes: sign * (hours * 60 + minutes) };
}

/** Days in a month, leap years included — 31 February is not a date. */
function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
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

  if (year < 1 || month < 1 || month > 12 || day < 1) return null;
  // Day-of-month is validated against the real month length, so "31/02/2024"
  // is rejected rather than silently rolling forward into March — and so an
  // ambiguous "02/30/2024" falls through to the next format instead of
  // resolving to a date the file never contained.
  if (day > daysInMonth(year, month)) return null;
  return [year, month, day];
}

function parseWithFormat(value: string, format: string, timeZone: string): number | null {
  const [datePart, rawTime] = splitDateTime(value);
  const date = splitDate(datePart, format);
  if (date === null) return null;

  const { time, offsetMinutes } = splitZone(rawTime);
  const timeFields = time.split(":");
  const readTime = (index: number): number => {
    const raw = timeFields[index];
    if (raw === undefined) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const fields: [number, number, number, number, number, number] = [
    date[0],
    date[1],
    date[2],
    readTime(0),
    readTime(1),
    readTime(2),
  ];

  // A stated offset is authoritative; only a value without one is wall clock.
  if (offsetMinutes !== null) {
    return (
      Date.UTC(fields[0], fields[1] - 1, fields[2], fields[3], fields[4], fields[5]) -
      offsetMinutes * 60_000
    );
  }

  return epochFromWallClock(fields, timeZone);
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

  // Native parsing gets a turn only for a value carrying a written month —
  // "15 January 2026", "Jan 15, 2026". A date made purely of digits and
  // separators that every format above rejected is invalid, and handing it to
  // `new Date` would resurrect it: the engine reads "02/30/2026" as 2 March
  // and re-imposes American field order on the way.
  if (!/[a-zA-Z]/.test(text)) return null;

  const native = new Date(text);
  if (!Number.isNaN(native.getTime())) {
    // The string named its own offset, so it is already an instant.
    if (EXPLICIT_ZONE.test(text)) return native.getTime();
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
