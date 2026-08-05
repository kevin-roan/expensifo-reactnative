import { useCallback, useState } from "react";

import {
  deleteSavedMapping,
  listSavedMappings,
  saveMapping,
  type SavedCsvMapping,
} from "@/db/repositories/csvImport";
import { useDbQuery } from "@/hooks/useDbQuery";
import type { CsvMapping } from "@/lib/csv/mapping";

export type SavedMappingsState = {
  saved: SavedCsvMapping[];
  loading: boolean;
  /** Name typed into the save sheet. */
  name: string;
  setName: (next: string) => void;
  save: (mapping: CsvMapping) => Promise<void>;
  remove: (name: string) => Promise<void>;
};

/**
 * The named mappings the user keeps between imports. Everything goes through
 * the repository, which stores them in the preferences table.
 */
export function useSavedMappings(): SavedMappingsState {
  const { data, loading, refetch } = useDbQuery(listSavedMappings, ["preferences"], []);
  const [name, setName] = useState("");

  const save = useCallback(
    async (mapping: CsvMapping) => {
      const trimmed = name.trim();
      if (trimmed === "") return;
      await saveMapping(trimmed, mapping);
      setName("");
      refetch();
    },
    [name, refetch],
  );

  const remove = useCallback(
    async (target: string) => {
      await deleteSavedMapping(target);
      refetch();
    },
    [refetch],
  );

  return { saved: data ?? [], loading, name, setName, save, remove };
}
