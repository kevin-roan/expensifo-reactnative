import { useCallback, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Archive, BoxArrowUp, DotsThreeVertical, SortAscending } from "phosphor-react-native";

import {
  ActionSheet,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  SegmentedControl,
} from "@/components/ui";
import type { CategoryKind } from "@/db/enums";
import { useTabFab, useTabFabStore } from "@/store/tabFab";
import { useTheme, useThemedStyles } from "@/theme";

import { CategoryList } from "../components/CategoryList";
import { ReorderableCategoryList } from "../components/ReorderableCategoryList";
import { SortSheet } from "../components/SortSheet";
import { useCategoryList } from "../hooks/useCategoryList";
import type { CategoryRowView } from "../types";
import { createStyles } from "./CategoriesScreen.styles";

const KIND_SEGMENTS = [
  { key: "expense", label: "Expenses" },
  { key: "income", label: "Income" },
];

/** Categories tab: expense / income lists, ordering, archiving and reordering. */
export function CategoriesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const list = useCategoryList();
  const bumpFabSpin = useTabFabStore((state) => state.bumpSpin);

  const [sortVisible, setSortVisible] = useState(false);
  const [overflowVisible, setOverflowVisible] = useState(false);

  const openEditor = (row: CategoryRowView) =>
    router.push({
      pathname: "/categories/edit",
      params: { name: row.name, kind: row.kind },
    });

  useTabFab(
    "categories",
    !list.showArchived,
    useCallback(
      () => router.push({ pathname: "/categories/edit", params: { kind: list.kind } }),
      [list.kind],
    ),
  );

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader
          drawn
          title={list.showArchived ? "Archived Categories" : "Categories"}
          onBack={list.showArchived ? () => list.setShowArchived(false) : undefined}
          right={
            <>
              <IconButton onPress={() => setSortVisible(true)} variant="surface">
                <SortAscending
                  size={theme.iconSize.md}
                  color={theme.colors.icon}
                  weight="bold"
                />
              </IconButton>
              <IconButton onPress={() => setOverflowVisible(true)} variant="surface">
                <DotsThreeVertical
                  size={theme.iconSize.md}
                  color={theme.colors.icon}
                  weight="bold"
                />
              </IconButton>
            </>
          }
        />
        <SegmentedControl
          segments={KIND_SEGMENTS}
          value={list.kind}
          onChange={(key) => {
            if (key !== list.kind) bumpFabSpin();
            list.setKind(key as CategoryKind);
          }}
        />
      </View>

      {list.rows.length === 0 ? (
        <EmptyState
          icon="other"
          title={list.loading ? "Loading categories…" : "No categories yet."}
          description={
            list.loading
              ? undefined
              : list.showArchived
                ? "Categories you archive are kept here."
                : "Add a category to start filing records under it."
          }
          style={styles.empty}
        />
      ) : list.reorderEnabled ? (
        <ReorderableCategoryList
          rows={list.rows}
          onSelect={openEditor}
          onReorder={list.reorder}
        />
      ) : (
        <CategoryList rows={list.rows} onSelect={openEditor} />
      )}

      <SortSheet
        visible={sortVisible}
        selected={list.sortOption}
        storedDefault={list.defaultSortOption}
        onClose={() => setSortVisible(false)}
        onApply={(option, makeDefault) => {
          void list.applySort(option, makeDefault);
        }}
      />

      <ActionSheet
        visible={overflowVisible}
        onClose={() => setOverflowVisible(false)}
        actions={[
          {
            key: "archived",
            label: list.showArchived
              ? "Show active categories"
              : "Show archived categories",
            icon: list.showArchived ? BoxArrowUp : Archive,
            onPress: () => list.setShowArchived(!list.showArchived),
          },
        ]}
      />
    </Screen>
  );
}
