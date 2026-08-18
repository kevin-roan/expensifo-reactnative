import { execute, queryAll, queryFirst, transaction } from "@/db/client";
import {
  CategoryTypeValue,
  CustomIntervalUnitValue,
  RecurrentPeriodValue,
  categoryKindFromCode,
  customIntervalUnitFromCode,
  recurrentPeriodFromCode,
  type CategoryKind,
  type CustomIntervalUnit,
  type RecurrentPeriod,
} from "@/db/enums";
import { invalidateWithCascade } from "@/db/events";
import type { RecurrentPatternRow } from "@/db/rows";
import { deviceTimezone } from "@/lib/recordFilters";
import { generateOccurrences } from "@/lib/recurrence";

import {
  addRecordsInBatch,
  signedValue,
  type RecordCategory,
  type Record as AppRecord,
  type RecordInput,
} from "./records";

/**
 * Recurrent patterns are templates, not records: nothing is visible to the user
 * until a pattern is MATERIALISED into real rows in `records`. That happens
 * lazily — see `materialisePatterns` — every time the records screen loads.
 *
 * `tags` is a plain comma-joined TEXT column here (patterns have no rows in
 * `records_tags`, which only joins persisted records). Nothing is escaped, so a
 * comma inside a tag name would split it; blanks are dropped in both directions.
 */
export type RecurringPattern = {
  id: string;
  value: number;
  title: string | null;
  description: string | null;
  categoryName: string | null;
  categoryKind: CategoryKind | null;
  categoryIcon: string | null;
  categoryIconEmoji: string | null;
  /** False once the referenced category row has been deleted underneath it. */
  hasCategory: boolean;
  /** First occurrence, as a UTC instant. */
  datetime: Date;
  /** IANA zone captured at entry; recurrence steps in this zone. */
  timezone: string | null;
  /** Last occurrence already written to `records`. */
  lastUpdate: Date | null;
  /** Inclusive final day the pattern may produce. */
  endDate: Date | null;
  period: RecurrentPeriod | null;
  customIntervalValue: number | null;
  customIntervalUnit: CustomIntervalUnit | null;
  tags: string[];
};

/** The fields a caller supplies; `id` and `lastUpdate` are ours. */
export type RecurringPatternInput = Omit<
  RecurringPattern,
  "id" | "hasCategory" | "categoryIcon" | "categoryIconEmoji" | "lastUpdate"
>;

type PatternRow = RecurrentPatternRow & {
  has_category: number;
  category_icon: string | null;
  category_icon_emoji: string | null;
};

const SELECT_PATTERNS = `
  SELECT p.*,
         (c.name IS NOT NULL) AS has_category,
         c.icon              AS category_icon,
         c.icon_emoji        AS category_icon_emoji
    FROM recurrent_record_patterns p
    LEFT JOIN categories c
      ON c.name = p.category_name AND c.category_type = p.category_type
`;

const splitTags = (value: string | null): string[] =>
  (value ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

const joinTags = (tags: readonly string[]): string =>
  tags
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
    .join(",");

function mapPattern(row: PatternRow): RecurringPattern {
  return {
    id: row.id,
    value: row.value ?? 0,
    title: row.title,
    description: row.description,
    categoryName: row.category_name,
    categoryKind: row.category_name === null ? null : categoryKindFromCode(row.category_type),
    categoryIcon: row.category_icon,
    categoryIconEmoji: row.category_icon_emoji,
    hasCategory: row.has_category === 1,
    datetime: new Date(row.datetime),
    timezone: row.timezone,
    lastUpdate: row.last_update === null ? null : new Date(row.last_update),
    endDate: row.end_date === null ? null : new Date(row.end_date),
    period: recurrentPeriodFromCode(row.recurrent_period),
    customIntervalValue: row.custom_interval_value,
    customIntervalUnit: customIntervalUnitFromCode(row.custom_interval_unit),
    tags: splitTags(row.tags),
  };
}

export function getPatterns(): Promise<RecurringPattern[]> {
  return queryAll<PatternRow, RecurringPattern>(
    `${SELECT_PATTERNS} ORDER BY p.datetime`,
    [],
    mapPattern,
  );
}

export function getPatternById(id: string): Promise<RecurringPattern | null> {
  return queryFirst<PatternRow, RecurringPattern>(
    `${SELECT_PATTERNS} WHERE p.id = ?`,
    [id],
    mapPattern,
  );
}

/**
 * Patterns are keyed by an opaque string id. With no crypto module available,
 * a timestamp plus randomness is collision-free enough for rows created on one
 * device by one user.
 */
function createPatternId(): string {
  const block = (): string =>
    Math.floor(Math.random() * 0x100000000)
      .toString(16)
      .padStart(8, "0");
  return `${Date.now().toString(16)}-${block()}-${block()}`;
}

/** The column list shared by insert and update, minus `id` and `last_update`. */
function patternValues(input: RecurringPatternInput): (string | number | null)[] {
  return [
    input.datetime.getTime(),
    input.timezone,
    input.value,
    input.title,
    input.description,
    input.categoryName,
    input.categoryKind === null ? null : CategoryTypeValue[input.categoryKind],
    input.period === null ? null : RecurrentPeriodValue[input.period],
    joinTags(input.tags),
    input.endDate === null ? null : input.endDate.getTime(),
    input.customIntervalValue,
    input.customIntervalUnit === null
      ? null
      : CustomIntervalUnitValue[input.customIntervalUnit],
  ];
}

export async function addPattern(input: RecurringPatternInput): Promise<string> {
  const id = createPatternId();
  await execute(
    `INSERT INTO recurrent_record_patterns
       (id, datetime, timezone, value, title, description, category_name, category_type,
        recurrent_period, tags, end_date, custom_interval_value, custom_interval_unit)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, ...patternValues(input)],
  );
  invalidateWithCascade("recurring");
  return id;
}

/**
 * Edits a pattern in place. Two details are load-bearing:
 *
 * - `last_update` is PRESERVED, so generation resumes where it left off instead
 *   of replaying the pattern from its start date and duplicating history.
 * - Already-generated records are cleared from NOW forward, not from the
 *   pattern's start date — using the start date would delete real history.
 */
export async function updatePattern(
  id: string,
  input: RecurringPatternInput,
): Promise<void> {
  const now = Date.now();
  await transaction(async (db) => {
    await db.runAsync("DELETE FROM records WHERE recurrence_id = ? AND datetime >= ?", [
      id,
      now,
    ]);
    await db.runAsync(
      `UPDATE recurrent_record_patterns
          SET datetime = ?, timezone = ?, value = ?, title = ?, description = ?,
              category_name = ?, category_type = ?, recurrent_period = ?, tags = ?,
              end_date = ?, custom_interval_value = ?, custom_interval_unit = ?
        WHERE id = ?`,
      [...patternValues(input), id],
    );
  });
  invalidateWithCascade("recurring");
}

/** Drops the pattern and its unspent future; past records stay as history. */
export async function deletePattern(id: string): Promise<void> {
  const now = Date.now();
  await transaction(async (db) => {
    await db.runAsync("DELETE FROM records WHERE recurrence_id = ? AND datetime >= ?", [
      id,
      now,
    ]);
    await db.runAsync("DELETE FROM recurrent_record_patterns WHERE id = ?", [id]);
  });
  invalidateWithCascade("recurring");
}

/** The category an occurrence inherits; null only for a pattern we skip. */
function patternCategory(pattern: RecurringPattern): RecordCategory | null {
  if (pattern.categoryName === null || pattern.categoryKind === null) return null;
  return {
    name: pattern.categoryName,
    kind: pattern.categoryKind,
    icon: pattern.categoryIcon,
    iconEmoji: pattern.categoryIconEmoji,
  };
}

/** An occurrence in the shape `addRecordsInBatch` persists. */
function toRecordInput(
  pattern: RecurringPattern,
  category: RecordCategory,
  utcDate: Date,
): RecordInput {
  return {
    amount: pattern.value,
    title: pattern.title,
    description: pattern.description,
    category,
    tags: pattern.tags,
    utcDate,
    timezone: pattern.timezone ?? undefined,
    recurrenceId: pattern.id,
  };
}

/**
 * An occurrence the records screen shows without it existing in the database.
 * The id is synthetic and negative so it can never collide with a real row.
 */
function toFutureRecord(
  pattern: RecurringPattern,
  category: RecordCategory,
  utcDate: Date,
  id: number,
): AppRecord {
  return {
    id,
    value: signedValue(pattern.value, category.kind),
    title: pattern.title,
    description: pattern.description,
    category,
    tags: pattern.tags,
    utcDate,
    timezone: pattern.timezone ?? deviceTimezone(),
    recurrenceId: pattern.id,
    isFutureRecord: true,
  };
}

/** End of the current day in the DEVICE's zone — the persist / project cutoff. */
function endOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
}

/**
 * The lazy generator behind the records screen: expands every pattern up to
 * `viewEndDate`, writes the occurrences that have already come due and returns
 * the rest as in-memory projections.
 *
 * Occurrences after the end of TODAY (device time, not UTC — otherwise a record
 * still dated tomorrow locally would be committed early) are never persisted;
 * they exist only for as long as the screen shows them, and become real rows on
 * the load that happens after their day arrives.
 *
 * A pattern whose period integer is unknown, or whose category has been
 * deleted, is skipped rather than allowed to take the whole load down.
 */
export function materialisePatterns(viewEndDate: Date): Promise<AppRecord[]> {
  // Two screens read the records at once — the list and a pinned overview
  // widget — and each asks for materialisation. Run concurrently, both pass
  // the "does this occurrence already exist" check before either has written,
  // and the pattern is committed twice. One run at a time removes the race;
  // the second caller's window may be narrower than the first's, so it waits
  // and then asks again rather than sharing the first run's answer.
  const run = inFlightMaterialisation
    .catch(() => undefined)
    .then(() => materialiseNow(viewEndDate));
  inFlightMaterialisation = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

let inFlightMaterialisation: Promise<void> = Promise.resolve();

async function materialiseNow(viewEndDate: Date): Promise<AppRecord[]> {
  const patterns = await getPatterns();
  const cutoff = endOfToday().getTime();
  const future: AppRecord[] = [];
  let persisted = false;

  for (const pattern of patterns) {
    const category = patternCategory(pattern);
    if (pattern.period === null || !pattern.hasCategory || !category) continue;

    const occurrences = generateOccurrences(pattern, viewEndDate);
    if (occurrences.length === 0) continue;

    const past = occurrences.filter((date) => date.getTime() <= cutoff);
    for (const date of occurrences) {
      if (date.getTime() > cutoff) {
        future.push(toFutureRecord(pattern, category, date, -(future.length + 1)));
      }
    }

    if (past.length > 0) {
      // Silent: this runs INSIDE the records query, and announcing here made
      // that query re-enter itself before it had returned — every load with a
      // due occurrence did the whole job twice. One announcement is made at
      // the end, and only if a row genuinely moved.
      const inserted = await addRecordsInBatch(
        past.map((date) => toRecordInput(pattern, category, date)),
        { silent: true },
      );
      const last = past[past.length - 1];
      const advanced = await execute(
        "UPDATE recurrent_record_patterns SET last_update = ? WHERE id = ? AND last_update IS NOT ?",
        [last.getTime(), pattern.id, last.getTime()],
      );
      if (inserted > 0 || advanced.changes > 0) persisted = true;
    }
  }

  if (persisted) invalidateWithCascade("recurring");
  return future;
}
