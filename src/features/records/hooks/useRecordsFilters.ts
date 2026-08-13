import { useCallback, useState } from "react";

import type { CategoryFilterKey } from "@/lib/recordFilters";

/** Everything the filter sheet and the search bar own. */
export type RecordFilterState = {
  categories: CategoryFilterKey[];
  tags: string[];
  /** Tags combine with OR when true, otherwise every tag must be present. */
  tagOrLogic: boolean;
  /** Categories and tags combine with OR when true, otherwise with AND. */
  categoryTagOrLogic: boolean;
};

export const emptyFilters: RecordFilterState = {
  categories: [],
  tags: [],
  tagOrLogic: false,
  categoryTagOrLogic: true,
};

export type RecordsFilters = {
  query: string;
  setQuery: (value: string) => void;
  searching: boolean;
  startSearch: () => void;
  stopSearch: () => void;
  filters: RecordFilterState;
  applyFilters: (next: RecordFilterState) => void;
  hasActiveFilters: boolean;
};

/** Search text and the category/tag filter. */
export function useRecordsFilters(): RecordsFilters {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [filters, setFilters] = useState<RecordFilterState>(emptyFilters);

  const startSearch = useCallback(() => {
    setSearching(true);
    setQuery("");
    setFilters(emptyFilters);
  }, []);

  const stopSearch = useCallback(() => {
    setSearching(false);
    setQuery("");
    setFilters(emptyFilters);
  }, []);

  return {
    query,
    setQuery,
    searching,
    startSearch,
    stopSearch,
    filters,
    applyFilters: setFilters,
    hasActiveFilters: filters.categories.length > 0 || filters.tags.length > 0,
  };
}
