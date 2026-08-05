import { Fragment, useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { SortAscending } from "phosphor-react-native";

import {
  Divider,
  FloatingAddButton,
  IconButton,
  Screen,
  ScreenHeader,
  SegmentedControl,
} from "@/components/ui";
import { expenseCategories, incomeCategories } from "@/placeholders";
import { categoriesScreenCopy, categoryTypeSegments } from "@/placeholders/categoriesExtra";
import { useTheme, useThemedStyles } from "@/theme";

import { CategoryListRow } from "../components/CategoryListRow";
import { SortSheet } from "../components/SortSheet";
import { createStyles } from "./CategoriesScreen.styles";

/** Categories tab: expense / income tabs over the category list. */
export function CategoriesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [sortSheetVisible, setSortSheetVisible] = useState(false);
  // The two tabs of the reference page; without this the income list is unreachable.
  const [typeKey, setTypeKey] = useState("expense");
  const categories = typeKey === "income" ? incomeCategories : expenseCategories;

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader
          title={categoriesScreenCopy.title}
          right={
            <IconButton onPress={() => setSortSheetVisible(true)} variant="surface">
              <SortAscending
                size={theme.iconSize.md}
                color={theme.colors.icon}
                weight="bold"
              />
            </IconButton>
          }
        />
        <SegmentedControl
          segments={categoryTypeSegments}
          value={typeKey}
          onChange={setTypeKey}
          style={styles.segments}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {categories.map((category, index) => (
          <Fragment key={category.id}>
            {index > 0 ? <Divider /> : null}
            <CategoryListRow
              category={category}
              onPress={() =>
                router.push({ pathname: "/categories/edit", params: { id: category.id } })
              }
            />
          </Fragment>
        ))}
      </ScrollView>

      <FloatingAddButton onPress={() => router.push("/categories/edit")} />

      <SortSheet
        visible={sortSheetVisible}
        selectedKey="custom"
        onClose={() => setSortSheetVisible(false)}
      />
    </Screen>
  );
}
