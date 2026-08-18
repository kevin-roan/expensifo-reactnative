import { useState } from "react";

import { getCategory } from "@/db/repositories/categories";
import { getRecordById, type Record, type RecordCategory } from "@/db/repositories/records";
import { getPatternById, type RecurringPattern } from "@/db/repositories/recurring";
import { useDbQuery } from "@/hooks/useDbQuery";
import { localFieldsInZone } from "@/lib/recordFilters";

import { emptyDraft, type RecordDraft, type RecordEditorMode } from "../types";

/** What the editor starts from, resolved once and then owned by the form. */
export type RecordSource = {
  loading: boolean;
  /** Set when the read failed; the editor shows this instead of spinning. */
  error: Error | null;
  /** Runs the read again after a failure. */
  retry: () => void;
  /** Null until the initial draft has been resolved. */
  initial: RecordDraft | null;
  /** The magnitude the amount field is seeded with. */
  initialAmount: number | null;
  record: Record | null;
  pattern: RecurringPattern | null;
};

type SourceArgs = {
  mode: RecordEditorMode;
  recordId: number | null;
  patternId: string | null;
  /**
   * A projected occurrence's UTC instant. Set when a FUTURE record is viewed:
   * the pattern supplies every field, but the date shown is the occurrence's.
   */
  occurrenceMillis?: number | null;
  /** Category chosen before the editor opened, for a brand-new record. */
  categoryName?: string;
  categoryKind?: "expense" | "income";
};

/** A UTC instant read back as the wall clock of the zone it was entered in. */
function localDateOf(instant: Date, timezone: string): Date {
  const f = localFieldsInZone(instant, timezone);
  return new Date(f.year, f.month - 1, f.day, f.hour, f.minute);
}

const hasTimeOfDay = (date: Date) => date.getHours() !== 0 || date.getMinutes() !== 0;

function draftFromRecord(record: Record, pattern: RecurringPattern | null): RecordDraft {
  const date = localDateOf(record.utcDate, record.timezone);
  return {
    category: record.category,
    title: record.title ?? "",
    note: record.description ?? "",
    date,
    hasTime: hasTimeOfDay(date),
    tags: record.tags,
    period: pattern?.period ?? null,
    customIntervalValue: pattern?.customIntervalValue ?? null,
    customIntervalUnit: pattern?.customIntervalUnit ?? null,
    endDate: pattern?.endDate ?? null,
  };
}

function draftFromPattern(pattern: RecurringPattern): RecordDraft {
  const timezone = pattern.timezone ?? "UTC";
  const date = localDateOf(pattern.datetime, timezone);
  const category: RecordCategory | null =
    pattern.categoryName === null || pattern.categoryKind === null
      ? null
      : {
          name: pattern.categoryName,
          kind: pattern.categoryKind,
          icon: pattern.categoryIcon,
          iconEmoji: pattern.categoryIconEmoji,
        };
  return {
    category,
    title: pattern.title ?? "",
    note: pattern.description ?? "",
    date,
    hasTime: hasTimeOfDay(date),
    tags: pattern.tags,
    period: pattern.period,
    customIntervalValue: pattern.customIntervalValue,
    customIntervalUnit: pattern.customIntervalUnit,
    endDate: pattern.endDate,
  };
}

type Loaded = {
  record: Record | null;
  pattern: RecurringPattern | null;
  category: RecordCategory | null;
};

async function loadSource(args: SourceArgs): Promise<Loaded> {
  if (args.mode === "pattern" && args.patternId !== null) {
    return { record: null, pattern: await getPatternById(args.patternId), category: null };
  }
  if (args.mode === "edit" && args.recordId !== null) {
    const record = await getRecordById(args.recordId);
    const pattern =
      record?.recurrenceId != null ? await getPatternById(record.recurrenceId) : null;
    return { record, pattern, category: null };
  }
  const category =
    args.categoryName && args.categoryKind
      ? await getCategory(args.categoryName, args.categoryKind)
      : null;
  return {
    record: null,
    pattern: null,
    category: category
      ? {
          name: category.name,
          kind: category.kind,
          icon: category.icon,
          iconEmoji: category.iconEmoji,
        }
      : null,
  };
}

/**
 * Resolves what the editor opens on. The draft is seeded EXACTLY ONCE: a later
 * invalidation must not overwrite what the user has typed since.
 */
export function useRecordSource(args: SourceArgs): RecordSource {
  const { mode, recordId, patternId, categoryName, categoryKind } = args;
  const { data, loading, error, refetch } = useDbQuery(
    () => loadSource(args),
    ["records", "recurring", "categories"],
    [mode, recordId, patternId, categoryName, categoryKind],
  );

  const [initial, setInitial] = useState<RecordDraft | null>(null);
  const [initialAmount, setInitialAmount] = useState<number | null>(null);
  const [seeded, setSeeded] = useState(false);

  if (!seeded && !loading && data !== undefined) {
    setSeeded(true);
    if (data.pattern !== null && mode === "pattern") {
      const draft = draftFromPattern(data.pattern);
      const occurrence = args.occurrenceMillis;
      if (occurrence != null) {
        const date = localDateOf(new Date(occurrence), data.pattern.timezone ?? "UTC");
        draft.date = date;
        draft.hasTime = hasTimeOfDay(date);
      }
      setInitial(draft);
      setInitialAmount(data.pattern.value);
    } else if (data.record !== null) {
      setInitial(draftFromRecord(data.record, data.pattern));
      setInitialAmount(data.record.value);
    } else {
      setInitial({ ...emptyDraft(), category: data.category });
      setInitialAmount(null);
    }
  }

  return {
    // A failed read is finished, not pending: without this the editor sat on
    // its spinner for the rest of the session and the Save button never came.
    loading: initial === null && error === null,
    error: initial === null ? error : null,
    retry: refetch,
    initial,
    initialAmount,
    record: data?.record ?? null,
    pattern: data?.pattern ?? null,
  };
}
