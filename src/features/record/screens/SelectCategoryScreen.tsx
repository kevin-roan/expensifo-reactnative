import { useState } from "react";
import { ScrollView } from "react-native";
import { router } from "expo-router";
import { SortAscending } from "phosphor-react-native";

import { EmptyState, IconButton, Screen, ScreenHeader, SegmentedControl } from "@/components/ui";
import type { CategoryKind } from "@/db/enums";
import type { Category } from "@/db/repositories/categories";
import { useTheme, useThemedStyles } from "@/theme";

import { setPickedCategory } from "../categoryChannel";
import { CategoryGrid } from "../components/CategoryGrid";
import { CategorySortSheet } from "../components/CategorySortSheet";
import { categoryTypeSegments, editorCopy } from "../copy";
import { useCategoryPicker } from "../hooks/useCategoryPicker";
import { createStyles } from "./SelectCategoryScreen.styles";

type SelectCategoryScreenProps = {
  /** "editor" pops back with the choice; otherwise a new record is opened. */
  returnTo?: string;
  /** The category the record being edited already carries, marked in the grid. */
  selectedName?: string;
};

/** Category chooser shown when adding a record. */
export function SelectCategoryScreen({
  returnTo,
  selectedName,
}: SelectCategoryScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const picker = useCategoryPicker();
  const [sortOpen, setSortOpen] = useState(false);

  const choose = (category: Category) => {
    if (returnTo === "editor") {
      setPickedCategory({
        name: category.name,
        kind: category.kind,
        icon: category.icon,
        iconEmoji: category.iconEmoji,
      });
      router.back();
      return;
    }
    router.replace({
      pathname: "/record/new",
      params: { categoryName: category.name, categoryKind: category.kind },
    });
  };

  return (
    <Screen edges={["top"]} padded={false}>
      <ScreenHeader
        centered
        title={editorCopy.selectCategoryTitle}
        onBack={() => router.back()}
        style={styles.header}
        right={
          <IconButton variant="surface" onPress={() => setSortOpen(true)}>
            <SortAscending size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
          </IconButton>
        }
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <SegmentedControl
          segments={categoryTypeSegments}
          value={picker.kind}
          onChange={(key) => picker.setKind(key as CategoryKind)}
        />
        {picker.categories.length === 0 && !picker.loading ? (
          <EmptyState
            icon="other"
            title={editorCopy.emptyCategories}
            description={editorCopy.emptyCategoriesHint}
          />
        ) : (
          <CategoryGrid
            categories={picker.categories}
            selectedName={selectedName || null}
            onSelectCategory={choose}
          />
        )}
      </ScrollView>

      <CategorySortSheet
        visible={sortOpen}
        selected={picker.sortOption}
        defaultOption={picker.defaultSortOption}
        onApply={picker.applySort}
        onClose={() => setSortOpen(false)}
      />
    </Screen>
  );
}
