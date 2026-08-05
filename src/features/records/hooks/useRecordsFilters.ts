import { useCallback, useState } from "react";

import { getWalletFilter, setWalletFilter } from "@/db/repositories/preferences";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useSeedOnChange } from "@/hooks/useSeededState";
import type { CategoryFilterKey } from "@/lib/recordFilters";
import { useActiveProfileId } from "@/store/session";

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
  /** Empty means "every wallet", exactly as the reference stores it. */
  walletIds: number[];
  setWalletIds: (ids: readonly number[]) => void;
};

/**
 * Search text, the category/tag filter and the wallet filter.
 *
 * The wallet selection is persisted per profile — the reference restores it on
 * every launch — so it is read through `useDbQuery` and written back through
 * the preferences repository rather than living only in component state.
 */
export function useRecordsFilters(): RecordsFilters {
  const profileId = useActiveProfileId();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [filters, setFilters] = useState<RecordFilterState>(emptyFilters);
  const [walletIds, setLocalWalletIds] = useState<number[]>([]);

  const { data: storedWalletIds } = useDbQuery(
    () => (profileId === null ? Promise.resolve([]) : getWalletFilter("home", profileId)),
    ["preferences", "profiles"],
    [profileId],
  );

  // The stored selection is the source of truth; local state only mirrors it so
  // the list re-filters the instant the sheet closes.
  useSeedOnChange(storedWalletIds, (ids) => {
    if (ids) setLocalWalletIds(ids);
  });

  const setWalletIds = useCallback(
    (ids: readonly number[]) => {
      setLocalWalletIds([...ids]);
      if (profileId !== null) void setWalletFilter("home", profileId, ids);
    },
    [profileId],
  );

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
    walletIds,
    setWalletIds,
  };
}
