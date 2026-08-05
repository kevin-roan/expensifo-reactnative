import { useCallback, useState } from "react";

/** The overlays the editor can raise. Only one is ever open at a time. */
export type EditorSheet =
  | "wallet"
  | "destination"
  | "date"
  | "time"
  | "endDate"
  | "tags"
  | "period"
  | "custom";

export type EditorSheets = {
  open: (sheet: EditorSheet) => void;
  close: () => void;
  isOpen: (sheet: EditorSheet) => boolean;
};

/** One slot of sheet visibility, so screens keep a single piece of view state. */
export function useEditorSheets(): EditorSheets {
  const [current, setCurrent] = useState<EditorSheet | null>(null);

  const open = useCallback((sheet: EditorSheet) => setCurrent(sheet), []);
  const close = useCallback(() => setCurrent(null), []);
  const isOpen = useCallback((sheet: EditorSheet) => current === sheet, [current]);

  return { open, close, isOpen };
}
