import { ScrollView } from "react-native";
import { router } from "expo-router";

import { Screen, ScreenHeader, SearchBar, SegmentedControl } from "@/components/ui";
import { expenseCategories } from "@/placeholders/categories";
import { categoryTypeSegments, recordDraft, recordEditorCopy } from "@/placeholders/record";
import { useThemedStyles } from "@/theme";

import { CategoryGrid } from "../components/CategoryGrid";
import { createStyles } from "./SelectCategoryScreen.styles";

/** Category chooser shown when adding a record. */
export function SelectCategoryScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen edges={["top"]} padded={false}>
      <ScreenHeader
        centered
        title={recordEditorCopy.selectCategoryTitle}
        onBack={() => router.back()}
        style={styles.header}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <SearchBar value="" placeholder={recordEditorCopy.searchPlaceholder} />
        <SegmentedControl segments={categoryTypeSegments} value="expense" />
        <CategoryGrid
          categories={expenseCategories}
          selectedId={recordDraft.selectedCategoryId}
          onSelectCategory={() => router.push("/record/new")}
        />
      </ScrollView>
    </Screen>
  );
}
