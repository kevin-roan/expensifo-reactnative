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
import { useRecordWallets, type RecordWallets } from "./useRecordWallets";

export type RecordEditor = {
  mode: RecordEditorMode;
  loading: boolean;
  draft: RecordDraft;
  patch: (changes: Partial<RecordDraft>) => void;
  setCategory: (category: RecordCategory) => void;
  amount: AmountInput;
  wallets: RecordWallets;
  suggestedTags: string[];
  /** Recurrence may only be set while the record does not exist yet. */
  canEditRecurrence: boolean;
  canDelete: boolean;
  canSave: boolean;
  save: () => void;
  remove: () => void;
};

type EditorArgs = {
  mode: RecordEditorMode;
  recordId: number | null;
  patternId: string | null;
  categoryName?: string;
  categoryKind?: "expense" | "income";
};

const NO_TAGS: string[] = [];

export function useRecordEditor(args: EditorArgs): RecordEditor {
  const { mode, recordId, patternId } = args;

  const source = useRecordSource(args);
  const [draft, setDraft] = useState<RecordDraft | null>(null);

  const patch = useCallback((changes: Partial<RecordDraft>) => {
    setDraft((current) => (current === null ? current : { ...current, ...changes }));
  }, []);

  /** Choosing an income category clears the destination: transfers are expenses. */
  const setCategory = useCallback((next: RecordCategory) => {
    setDraft((current) =>
      current === null
        ? current
        : {
            ...current,
            category: next,
            destinationWalletId:
              next.kind === "income" ? null : current.destinationWalletId,
          },
    );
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
  const wallets = useRecordWallets(
    working ?? ({ category: null, walletId: null, destinationWalletId: null } as RecordDraft),
    patch,
    working !== null,
  );

  // Declared after the wallets so the field can round to the source wallet's
  // own currency rather than the global default.
  const amount = useAmountInput(wallets.source?.currency ?? null);

  // Seeded exactly once: the amount field's identity changes when the wallet's
  // currency resolves, and re-running this would wipe what has been typed.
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

  const { save, remove } = useRecordCommands({
    mode,
    recordId,
    patternId,
    draft,
    amount: amount.value,
    wallets,
    recurrenceId: source.record?.recurrenceId ?? null,
  });

  return {
    mode,
    loading: working === null,
    draft: working ?? ({} as RecordDraft),
    patch,
    setCategory,
    amount,
    wallets,
    suggestedTags: suggestedTags ?? NO_TAGS,
    canEditRecurrence: mode !== "edit",
    canDelete: mode !== "create",
    canSave:
      working?.category != null &&
      amount.value > 0 &&
      // A pattern without a period is not a pattern any more.
      (mode !== "pattern" || working.period !== null),
    save,
    remove,
  };
}
