import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";

import type { CategoryKind } from "@/db/enums";
import {
  getCategoriesByKind,
  reorderCategories,
  sortCategories,
  type Category,
  type CategorySortOption,
} from "@/db/repositories/categories";
import { useDbQuery } from "@/hooks/useDbQuery";
import { formatRelativeDay, type FormatSettings } from "@/lib/format";
import { useFormatSettings, usePreference, usePreferencesStore } from "@/store/preferences";

import { sortOptionFromIndex, sortOptionToIndex, type CategoryRowView } from "../types";

/** Usage caption: how many records, and when the category was last used. */
function usageLabel(category: Category, settings: FormatSettings): string {
  const count = category.recordCount;
  if (count === 0 && !category.lastUsed) return "Never used";

  const records = count === 1 ? "1 record" : `${count} records`;
  if (!category.lastUsed) return records;
  return `${records} · ${formatRelativeDay(category.lastUsed, settings)}`;
}

function toRow(category: Category, settings: FormatSettings): CategoryRowView {
  return {
    name: category.name,
    kind: category.kind,
    icon: category.icon,
    usageLabel: usageLabel(category, settings),
    isArchived: category.isArchived,
  };
}

/**
 * State behind the categories tab: which kind is shown, whether the archived
 * view is open, and the ordering — which starts at the stored default and can
 * be changed for the session or persisted as the new default.
 */
export function useCategoryList() {
  const settings = useFormatSettings();
  const defaultSortIndex = usePreference("categoryListSortOption");
  const setPreference = usePreferencesStore((state) => state.set);
  const defaultSortOption = sortOptionFromIndex(defaultSortIndex);

  const [kind, setKind] = useState<CategoryKind>("expense");
  const [showArchived, setShowArchived] = useState(false);
  const [sortOption, setSortOption] = useState<CategorySortOption>(defaultSortOption);

  // The preference resolves after hydration, so the session ordering follows it
  // until the user chooses something else for this session.
  const touched = useRef(false);
  useEffect(() => {
    if (!touched.current) setSortOption(defaultSortOption);
  }, [defaultSortOption]);

  const { data, loading } = useDbQuery(
    () => getCategoriesByKind(kind, { includeArchived: showArchived }),
    ["categories"],
    [kind, showArchived],
  );

  // `includeArchived` widens the query to both states; the archived view wants
  // only the archived half of it.
  const rows = useMemo(() => {
    const visible = (data ?? []).filter((category) => category.isArchived === showArchived);
    return sortCategories(visible, sortOption).map((category) => toRow(category, settings));
  }, [data, showArchived, sortOption, settings]);

  const applySort = useCallback(
    async (option: CategorySortOption, makeDefault: boolean) => {
      touched.current = true;
      setSortOption(option);
      if (makeDefault) {
        await setPreference("categoryListSortOption", sortOptionToIndex(option));
      }
    },
    [setPreference],
  );

  const reorder = useCallback(
    (orderedNames: readonly string[]) => {
      reorderCategories(orderedNames, kind).catch((cause: unknown) => {
        // The rows have already moved on screen; a silent failure would leave
        // the list showing an order the database never took.
        Alert.alert(
          "The order was not saved",
          cause instanceof Error && cause.message.length > 0
            ? cause.message
            : "The database refused the change.",
        );
      });
    },
    [kind],
  );

  return {
    kind,
    setKind,
    showArchived,
    setShowArchived,
    sortOption,
    defaultSortOption,
    applySort,
    reorder,
    /** Dragging only makes sense while the list shows its stored order. */
    reorderEnabled: sortOption === "original" && !showArchived,
    rows,
    loading,
  };
}
