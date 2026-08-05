import type { CategoryKind } from "@/db/enums";
import type { Record } from "@/db/repositories/records";
import { zonedFields } from "@/lib/intl";

/**
 * Pure predicates over records: searching, filtering, wallet-aware views,
 * day grouping and totals. Nothing here touches the database and nothing
 * formats for display — the callers turn these results into view models.
 *
 * Two rules run through the whole file:
 * - A record's day is its day in ITS OWN timezone, never the viewer's.
 * - Transfers are excluded from every income / expense / balance total,
 *   because the same money is already counted on the source wallet.
 */

const WORD_SEPARATORS = /[\s\-_.,;:!?()]+/;

/** True when the record moves money between two wallets. */
export const isTransfer = (record: Record): boolean => record.transferWalletId !== null;

/** The wall-clock fields of a UTC instant, seen from `timeZone`. */
export type LocalFields = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

/** The IANA zone of this device, used when a row carries no timezone. */
export function deviceTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Splits a UTC instant into the calendar fields it shows in `timeZone`. */
export function localFieldsInZone(instant: Date, timeZone: string): LocalFields {
  const fields = zonedFields(instant, timeZone);
  return {
    year: fields.year,
    month: fields.month,
    day: fields.day,
    hour: fields.hour,
    minute: fields.minute,
  };
}

/** The record's calendar fields in its own zone. */
export const localFieldsOf = (record: Record): LocalFields =>
  localFieldsInZone(record.utcDate, record.timezone);

/** A comparable number at minute resolution: YYYYMMDDhhmm. */
const minuteKey = (f: LocalFields): number =>
  ((f.year * 100 + f.month) * 100 + f.day) * 10000 + f.hour * 100 + f.minute;

/** A comparable number at day resolution: YYYYMMDD. */
const dayKey = (f: LocalFields): number => (f.year * 100 + f.month) * 100 + f.day;

const fieldsOfLocalDate = (date: Date): LocalFields => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
  day: date.getDate(),
  hour: date.getHours(),
  minute: date.getMinutes(),
});

/**
 * Membership test for an interval expressed in wall-clock terms: the record
 * belongs when its local time, in its own zone, sits inside `[from, to]` at
 * minute resolution. This is the JS half of the widened SQL interval query.
 */
export function isWithinLocalInterval(record: Record, from: Date, to: Date): boolean {
  const key = minuteKey(localFieldsOf(record));
  return (
    key >= minuteKey(fieldsOfLocalDate(from)) && key <= minuteKey(fieldsOfLocalDate(to))
  );
}

const words = (text: string): string[] =>
  text.toLowerCase().split(WORD_SEPARATORS).filter((word) => word.length > 0);

/**
 * Word-prefix search: every query term must start SOME word of `text`.
 * Deliberately not a substring or fuzzy match — "gro st" finds
 * "Grocery store", "ery" finds nothing.
 */
export function matchesSmartSearch(text: string | null | undefined, query: string): boolean {
  if (!text || !query) return false;
  const textWords = words(text);
  const queryTerms = words(query);
  if (textWords.length === 0 || queryTerms.length === 0) return false;
  return queryTerms.every((term) => textWords.some((word) => word.startsWith(term)));
}

/** A category the filter selects, keyed the way the database keys them. */
export type CategoryFilterKey = { name: string; kind: CategoryKind };

export type RecordFilterOptions = {
  query?: string;
  categories?: CategoryFilterKey[];
  tags?: string[];
  /** Tags combine with OR when true, otherwise every tag must be present. */
  tagOrLogic?: boolean;
  /** Categories and tags combine with OR when true, otherwise with AND. */
  categoryTagOrLogic?: boolean;
};

/**
 * Applies the search box and the filter sheet. Search looks at the title,
 * the description, the category name and the tags; the category and tag
 * filters combine according to the two logic flags.
 */
export function filterRecords(
  records: Record[],
  options: RecordFilterOptions = {},
): Record[] {
  const query = (options.query ?? "").trim().toLowerCase();
  const categories = options.categories ?? [];
  const tags = options.tags ?? [];
  const tagOrLogic = options.tagOrLogic ?? false;
  const categoryTagOrLogic = options.categoryTagOrLogic ?? true;

  const hasSearch = query.length > 0;
  const hasCategories = categories.length > 0;
  const hasTags = tags.length > 0;
  if (!hasSearch && !hasCategories && !hasTags) return records;

  return records.filter((record) => {
    const matchesSearch =
      !hasSearch ||
      matchesSmartSearch(record.title, query) ||
      matchesSmartSearch(record.description, query) ||
      matchesSmartSearch(record.category?.name, query) ||
      matchesSmartSearch(record.tags.join(" "), query);

    const matchesCategories =
      !hasCategories ||
      categories.some(
        (candidate) =>
          candidate.name === record.category?.name &&
          candidate.kind === record.category?.kind,
      );

    const matchesTags =
      !hasTags ||
      (tagOrLogic
        ? tags.some((tag) => record.tags.includes(tag))
        : tags.every((tag) => record.tags.includes(tag)));

    const matchesCombo =
      hasCategories && hasTags && categoryTagOrLogic
        ? matchesCategories || matchesTags
        : matchesCategories && matchesTags;

    return matchesSearch && matchesCombo;
  });
}

/**
 * Keeps the records that belong to the selected wallets, treating a transfer
 * as visible from both ends of the move:
 * - the source wallet sees the row unchanged (negative, money leaving);
 * - a destination-only match sees a copy carrying the amount that ARRIVED,
 *   flagged so the UI resolves its currency from the destination wallet;
 * - when both wallets are selected the row appears once, as the source.
 */
export function applyWalletFilter(
  records: Record[],
  selectedWalletIds: readonly number[],
): Record[] {
  if (selectedWalletIds.length === 0) return records;
  const selected = new Set(selectedWalletIds);
  const result: Record[] = [];
  for (const record of records) {
    if (record.walletId !== null && selected.has(record.walletId)) {
      result.push(record);
      continue;
    }
    if (record.transferWalletId !== null && selected.has(record.transferWalletId)) {
      result.push({
        ...record,
        value: record.transferValue ?? Math.abs(record.value),
        isDestinationTransferView: true,
      });
    }
  }
  return result;
}

/** One day's worth of records, newest first. */
export type RecordsPerDay = {
  /** `YYYYMMDD` in the records' own zone — stable across viewers. */
  key: string;
  /** Local midnight of that calendar day, for date formatting. */
  date: Date;
  records: Record[];
  /** Signed day total, transfers excluded. */
  total: number;
};

/**
 * Groups by the local calendar day of each record's OWN timezone, so a record
 * entered in Vienna keeps its Vienna day when read in London. Days and the
 * records inside them are ordered newest first, ties broken by id.
 */
export function groupRecordsByDay(records: Record[]): RecordsPerDay[] {
  const groups = new Map<number, { fields: LocalFields; records: Record[] }>();
  for (const record of records) {
    const fields = localFieldsOf(record);
    const key = dayKey(fields);
    const group = groups.get(key);
    if (group) group.records.push(record);
    else groups.set(key, { fields, records: [record] });
  }

  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .map(([key, group]) => {
      const sorted = [...group.records].sort((a, b) => {
        const byTime = b.utcDate.getTime() - a.utcDate.getTime();
        return byTime !== 0 ? byTime : (b.id ?? 0) - (a.id ?? 0);
      });
      return {
        key: String(key),
        date: new Date(group.fields.year, group.fields.month - 1, group.fields.day),
        records: sorted,
        total: sorted.reduce(
          (sum, record) => (isTransfer(record) ? sum : sum + record.value),
          0,
        ),
      };
    });
}

export type RecordsSummary = {
  income: number;
  expenses: number;
  balance: number;
};

/**
 * Income, expenses and balance for a set of records, transfers excluded.
 * Income and expenses are magnitudes; the balance is the signed sum, so
 * `income - expenses === balance`. A record without a category is placed by
 * the sign of its value.
 */
export function summariseRecords(records: Record[]): RecordsSummary {
  let income = 0;
  let expenses = 0;
  let balance = 0;
  for (const record of records) {
    if (isTransfer(record)) continue;
    const kind = record.category?.kind ?? (record.value >= 0 ? "income" : "expense");
    if (kind === "income") income += Math.abs(record.value);
    else expenses += Math.abs(record.value);
    balance += record.value;
  }
  return { income, expenses, balance };
}
