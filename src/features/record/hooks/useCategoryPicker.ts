import { useMemo, useState } from "react";

import {
  getCategoriesByKind,
  sortCategories,
  type Category,
  type CategorySortOption,
} from "@/db/repositories/categories";
import type { CategoryKind } from "@/db/enums";
import { useDbQuery } from "@/hooks/useDbQuery";
import { usePreference, usePreferencesStore } from "@/store/preferences";

export type CategoryPicker = {
  kind: CategoryKind;
  setKind: (kind: CategoryKind) => void;
  categories: Category[];
  loading: boolean;
  /** The order currently applied — the stored default until one is chosen. */
  sortOption: CategorySortOption;
  /** The persisted default, so the sheet can pre-tick "make it default". */
  defaultSortOption: CategorySortOption;
  /** Applies an order; when `makeDefault` it also becomes the stored default. */
  applySort: (option: CategorySortOption, makeDefault: boolean) => void;
};

/** The persisted default ordering, as the categories screen stores it. */
const SORT_BY_INDEX: readonly CategorySortOption[] = [
  "original",
  "lastUsed",
  "mostUsed",
  "alphabetical",
];

const NO_CATEGORIES: Category[] = [];

/** Active categories of one kind, ordered as chosen in the sort sheet. */
export function useCategoryPicker(initialKind: CategoryKind = "expense"): CategoryPicker {
  const [kind, setKind] = useState<CategoryKind>(initialKind);
  const storedIndex = usePreference("categoryListSortOption");
  const setPreference = usePreferencesStore((state) => state.set);

  const defaultSortOption = SORT_BY_INDEX[storedIndex] ?? "original";
  // Null until the sheet picks one: the stored default applies meanwhile.
  const [override, setOverride] = useState<CategorySortOption | null>(null);
  const sortOption = override ?? defaultSortOption;

  const { data, loading } = useDbQuery(
    () => getCategoriesByKind(kind),
    ["categories", "records"],
    [kind],
  );

  const applySort = (option: CategorySortOption, makeDefault: boolean) => {
    setOverride(option);
    if (makeDefault) {
      void setPreference("categoryListSortOption", SORT_BY_INDEX.indexOf(option));
    }
  };

  const categories = useMemo(
    () => sortCategories(data ?? NO_CATEGORIES, sortOption),
    [data, sortOption],
  );

  return { kind, setKind, categories, loading, sortOption, defaultSortOption, applySort };
}
