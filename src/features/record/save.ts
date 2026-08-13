import type { RecordInput } from "@/db/repositories/records";
import type { RecurringPatternInput } from "@/db/repositories/recurring";
import { deviceTimezone } from "@/lib/recordFilters";

import type { RecordDraft } from "./types";

/** The instant the wall-clock draft refers to, with the time dropped if unset. */
export function draftInstant(draft: RecordDraft): Date {
  const { date, hasTime } = draft;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hasTime ? date.getHours() : 0,
    hasTime ? date.getMinutes() : 0,
  );
}

const orNull = (text: string): string | null => {
  const trimmed = text.trim();
  return trimmed.length === 0 ? null : trimmed;
};

/** The draft as the records repository wants it. The sign is derived there. */
export function toRecordInput(
  draft: RecordDraft,
  amount: number,
  recurrenceId: string | null,
): RecordInput | null {
  if (draft.category === null) return null;
  return {
    amount,
    title: orNull(draft.title),
    description: orNull(draft.note),
    category: draft.category,
    tags: draft.tags,
    utcDate: draftInstant(draft),
    timezone: deviceTimezone(),
    recurrenceId,
  };
}

/** The same draft as a recurring template. */
export function toPatternInput(
  draft: RecordDraft,
  amount: number,
): RecurringPatternInput | null {
  if (draft.category === null || draft.period === null) return null;
  const custom = draft.period === "custom";
  return {
    value: amount,
    title: orNull(draft.title),
    description: orNull(draft.note),
    categoryName: draft.category.name,
    categoryKind: draft.category.kind,
    datetime: draftInstant(draft),
    timezone: deviceTimezone(),
    endDate: draft.endDate,
    period: draft.period,
    customIntervalValue: custom ? draft.customIntervalValue : null,
    customIntervalUnit: custom ? draft.customIntervalUnit : null,
    tags: draft.tags,
  };
}
