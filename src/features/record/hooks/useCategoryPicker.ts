import { useMemo, useState } from "react";

import {
  getCategoriesByKind,
  sortCategories,
  type Category,
  type CategorySortOption,
} from "@/db/repositories/categories";
import type { CategoryKind } from "@/db/enums";
import { useDbQuery } from "@/hooks/useDbQuery";
import { usePreference } from "@/store/preferences";

export type CategoryPicker = {
  kind: CategoryKind;
  setKind: (kind: CategoryKind) => void;
  search: string;
  setSearch: (search: string) => void;
  categories: Category[];
  loading: boolean;
};

/** The persisted default ordering, as the categories screen stores it. */
const SORT_BY_INDEX: readonly CategorySortOption[] = [
  "original",
  "lastUsed",
  "mostUsed",
  "alphabetical",
];

const NO_CATEGORIES: Category[] = [];

/** Active categories of one kind, in the user's default order, filtered. */
export function useCategoryPicker(initialKind: CategoryKind = "expense"): CategoryPicker {
  const [kind, setKind] = useState<CategoryKind>(initialKind);
  const [search, setSearch] = useState("");
  const sortIndex = usePreference("categoryListSortOption");

  const { data, loading } = useDbQuery(
    () => getCategoriesByKind(kind),
    ["categories", "records"],
    [kind],
  );

  const categories = useMemo(() => {
    const sorted = sortCategories(data ?? NO_CATEGORIES, SORT_BY_INDEX[sortIndex] ?? "original");
    const needle = search.trim().toLowerCase();
    if (needle.length === 0) return sorted;
    return sorted.filter((category) => category.name.toLowerCase().includes(needle));
  }, [data, search, sortIndex]);

  return { kind, setKind, search, setSearch, categories, loading };
}
