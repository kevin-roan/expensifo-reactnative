import { useMemo } from "react";

import { currencySymbolFor, formatDate, formatTime } from "@/lib/format";
import { periodLabel } from "@/lib/recurrence";
import { useFormatSettings } from "@/store/preferences";

import { editorCopy } from "../copy";
import type { RecordEditor } from "./useRecordEditor";

/** Everything the editor's rows display, pre-formatted. */
export type EditorView = {
  title: string;
  sign: "-" | "+";
  currencySymbol: string;
  amountCaption: string;
  categoryLabel: string;
  categoryIcon: string;
  walletLabel: string;
  destinationLabel: string;
  dateLabel: string;
  timeLabel: string;
  hasTime: boolean;
  periodLabel: string;
  endDateLabel: string;
  hasEndDate: boolean;
};

const HEADER_TITLES = {
  create: editorCopy.createTitle,
  edit: editorCopy.editTitle,
  pattern: editorCopy.patternTitle,
} as const;

/** Maps the editor's domain state onto the strings the rows render. */
export function useEditorView(editor: RecordEditor): EditorView {
  const settings = useFormatSettings();
  const { draft, wallets, mode } = editor;

  return useMemo(() => {
    const category = draft.category ?? null;
    const currency = wallets.source?.currency ?? settings.mainCurrency ?? "";
    const date = draft.date instanceof Date ? draft.date : new Date();

    return {
      title: HEADER_TITLES[mode],
      sign: category?.kind === "income" ? "+" : "-",
      currencySymbol: currency ? currencySymbolFor(currency) : "",
      amountCaption: wallets.source?.name ?? "",
      categoryLabel: category?.name ?? editorCopy.categoryPlaceholder,
      categoryIcon: category?.icon ?? "other",
      walletLabel: wallets.source?.name ?? editorCopy.walletLabel,
      destinationLabel: wallets.destination?.name ?? editorCopy.noDestination,
      dateLabel: formatDate(date, settings),
      timeLabel: draft.hasTime ? formatTime(date, settings) : editorCopy.addTime,
      hasTime: draft.hasTime === true,
      periodLabel:
        draft.period === null
          ? editorCopy.notRepeat
          : periodLabel(draft.period, draft.customIntervalValue, draft.customIntervalUnit),
      endDateLabel:
        draft.endDate === null
          ? editorCopy.endDateNotSet
          : formatDate(draft.endDate, settings),
      hasEndDate: draft.endDate !== null,
    };
  }, [draft, wallets.source, wallets.destination, settings, mode]);
}
