import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import type { RecordCategory } from "@/db/repositories/records";
import { getSuggestedTags } from "@/db/repositories/tags";
import { useDbQuery } from "@/hooks/useDbQuery";

import { takePickedCategory } from "../categoryChannel";
import type { RecordDraft, RecordEditorMode } from "../types";
import { useAmountInput, type AmountInput } from "./useAmountInput";
import { useRecordCommands } from "./useRecordCommands";
import { useRecordSource } from "./useRecordSource";

export type RecordEditor = {
  mode: RecordEditorMode;
  /** A projected future record: everything shown, nothing changeable. */
  readOnly: boolean;
  loading: boolean;
  /** Set when the record could not be read; the screen offers `retry`. */
  error: Error | null;
  retry: () => void;
  draft: RecordDraft;
  patch: (changes: Partial<RecordDraft>) => void;
  setCategory: (category: RecordCategory) => void;
  amount: AmountInput;
  suggestedTags: string[];
  /** Recurrence may only be set while the record does not exist yet. */
  canEditRecurrence: boolean;
  canDelete: boolean;
  canSave: boolean;
  /** True while a write is in flight. */
  saving: boolean;
  save: () => void;
  remove: () => void;
};

type EditorArgs = {
  mode: RecordEditorMode;
  recordId: number | null;
  patternId: string | null;
  /** True when a projected FUTURE occurrence is being viewed, not edited. */
  readOnly?: boolean;
  /** The viewed occurrence's UTC instant, shown instead of the anchor date. */
  occurrenceMillis?: number | null;
  categoryName?: string;
  categoryKind?: "expense" | "income";
};

const NO_TAGS: string[] = [];

export function useRecordEditor(args: EditorArgs): RecordEditor {
  const { mode, recordId, patternId } = args;
  const readOnly = args.readOnly === true;

  const source = useRecordSource(args);
  const [draft, setDraft] = useState<RecordDraft | null>(null);

  const patch = useCallback((changes: Partial<RecordDraft>) => {
    setDraft((current) => (current === null ? current : { ...current, ...changes }));
  }, []);

  const setCategory = useCallback((next: RecordCategory) => {
    setDraft((current) => (current === null ? current : { ...current, category: next }));
  }, []);

  /** A category chosen on the picker route arrives while we regain focus. */
  useFocusEffect(
    useCallback(() => {
      const picked = takePickedCategory();
      if (picked) setCategory(picked);
    }, [setCategory]),
  );

  const { initial, initialAmount } = source;
  const working = draft ?? initial;

  const amount = useAmountInput();

  // Seeded exactly once, so a later re-run cannot wipe what has been typed.
  const seeded = useRef(false);
  const { reset } = amount;
  useEffect(() => {
    if (initial === null || seeded.current) return;
    seeded.current = true;
    setDraft(initial);
    reset(initialAmount);
  }, [initial, initialAmount, reset]);

  const category = working?.category ?? null;
  const selectedTags = working?.tags ?? NO_TAGS;
  const { data: suggestedTags } = useDbQuery(
    () =>
      category === null
        ? Promise.resolve(NO_TAGS)
        : getSuggestedTags(category.name, category.kind, selectedTags),
    ["tags", "records"],
    [category?.name, category?.kind, selectedTags.join(",")],
  );

  // `working`, not `draft`: the draft state is committed one render after the
  // source resolves, so a Save pressed in that gap read null and did nothing.
  const { save, remove, busy } = useRecordCommands({
    mode,
    recordId,
    patternId,
    draft: working,
    amount: amount.value,
    recurrenceId: source.record?.recurrenceId ?? null,
  });

  return {
    mode,
    readOnly,
    loading: working === null && source.error === null,
    error: working === null ? source.error : null,
    retry: source.retry,
    draft: working ?? ({} as RecordDraft),
    patch,
    setCategory,
    amount,
    suggestedTags: suggestedTags ?? NO_TAGS,
    canEditRecurrence: !readOnly && mode !== "edit",
    canDelete: !readOnly && mode !== "create",
    saving: busy,
    canSave:
      !readOnly &&
      !busy &&
      working?.category != null &&
      amount.value > 0 &&
      // A pattern without a period is not a pattern any more.
      (mode !== "pattern" || working.period !== null),
    save,
    remove,
  };
}
