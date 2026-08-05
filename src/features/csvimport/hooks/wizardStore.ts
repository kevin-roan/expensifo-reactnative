import { create } from "zustand";

import { emptyMapping, type CsvMapping } from "@/lib/csv/mapping";
import type { CsvRow } from "@/lib/csv/parse";

/**
 * The wizard's working set, held outside React so it survives the navigation
 * between the four steps. Nothing here is persisted: closing the wizard and
 * starting again re-parses from the text the user pastes.
 */
export type CsvWizardState = {
  headers: string[];
  rows: CsvRow[];
  mapping: CsvMapping;
  /** Replaces the parsed source and drops any mapping made for the old one. */
  setSource: (headers: string[], rows: CsvRow[]) => void;
  setMapping: (mapping: CsvMapping) => void;
  reset: () => void;
};

export const useCsvWizardStore = create<CsvWizardState>((set) => ({
  headers: [],
  rows: [],
  mapping: emptyMapping(),

  setSource: (headers, rows) => set({ headers, rows, mapping: emptyMapping() }),
  setMapping: (mapping) => set({ mapping }),
  reset: () => set({ headers: [], rows: [], mapping: emptyMapping() }),
}));
