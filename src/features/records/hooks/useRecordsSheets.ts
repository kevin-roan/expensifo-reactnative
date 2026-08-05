import { useCallback, useState } from "react";

/** Every modal the home tab can put on screen; only one is ever open. */
export type RecordsSheetName =
  | "period"
  | "month"
  | "year"
  | "range"
  | "filter"
  | "walletFilter"
  | "moveToWallet"
  | "selectionMenu";

export type RecordsSheets = {
  open: RecordsSheetName | null;
  isOpen: (name: RecordsSheetName) => boolean;
  show: (name: RecordsSheetName) => void;
  close: () => void;
};

/** Which sheet is showing. Pure view state — nothing here touches the data. */
export function useRecordsSheets(): RecordsSheets {
  const [open, setOpen] = useState<RecordsSheetName | null>(null);

  return {
    open,
    isOpen: useCallback((name: RecordsSheetName) => open === name, [open]),
    show: useCallback((name: RecordsSheetName) => setOpen(name), []),
    close: useCallback(() => setOpen(null), []),
  };
}
