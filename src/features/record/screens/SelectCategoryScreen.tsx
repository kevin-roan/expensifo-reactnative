import { ScrollView } from "react-native";
import { router } from "expo-router";

import { EmptyState, Screen, ScreenHeader, SearchBar, SegmentedControl } from "@/components/ui";
import type { CategoryKind } from "@/db/enums";
import type { Category } from "@/db/repositories/categories";
import { useThemedStyles } from "@/theme";

import { setPickedCategory } from "../categoryChannel";
import { CategoryGrid } from "../components/CategoryGrid";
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
  const styles = useThemedStyles(createStyles);
  const picker = useCategoryPicker();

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
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <SearchBar
          value={picker.search}
          onChangeText={picker.setSearch}
          placeholder={editorCopy.searchPlaceholder}
        />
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
    </Screen>
  );
}
