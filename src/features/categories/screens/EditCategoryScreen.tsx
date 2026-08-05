import { View } from "react-native";
import { router } from "expo-router";
import { Trash } from "phosphor-react-native";

import {
  AppText,
  Button,
  IconButton,
  IconTile,
  Screen,
  ScreenHeader,
  SectionHeader,
  SegmentedControl,
  TextField,
} from "@/components/ui";
import { categoryIconOptions, expenseCategories } from "@/placeholders";
import { categoryTypeSegments, editCategoryCopy } from "@/placeholders/categoriesExtra";
import { useTheme, useThemedStyles } from "@/theme";

import { IconPickerGrid } from "../components/IconPickerGrid";
import { createStyles } from "./EditCategoryScreen.styles";

type EditCategoryScreenProps = {
  /** Forwarded from the route search param; nothing is fetched with it. */
  categoryId?: string;
};

/** Create / edit category form. */
export function EditCategoryScreen({ categoryId }: EditCategoryScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const isEditing = Boolean(categoryId);
  const category = expenseCategories[0];

  return (
    <Screen
      scroll
      edges={["top", "bottom"]}
      footer={
        <View style={styles.footer}>
          <Button
            label={editCategoryCopy.saveLabel}
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.back()}
          />
          {isEditing ? (
            <Button
              label={editCategoryCopy.deleteLabel}
              variant="destructive"
              size="md"
              fullWidth
              onPress={() => router.back()}
            />
          ) : null}
        </View>
      }
    >
      <ScreenHeader
        centered
        title={isEditing ? editCategoryCopy.editTitle : editCategoryCopy.createTitle}
        onBack={() => router.back()}
        right={
          isEditing ? (
            <IconButton variant="surface">
              <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
            </IconButton>
          ) : undefined
        }
      />

      <View style={styles.preview}>
        <IconTile name={category.icon} size="lg" variant="inverse" />
        <AppText variant="h3" align="center" numberOfLines={1}>
          {isEditing ? category.name : editCategoryCopy.previewFallbackName}
        </AppText>
      </View>

      <View style={styles.form}>
        <TextField
          label={editCategoryCopy.nameLabel}
          placeholder={editCategoryCopy.namePlaceholder}
          value={isEditing ? category.name : ""}
        />
        <SegmentedControl segments={categoryTypeSegments} value="expense" />
      </View>

      <View style={styles.section}>
        <SectionHeader title={editCategoryCopy.iconSectionTitle} variant="title" />
        <IconPickerGrid options={categoryIconOptions} selected={category.icon} />
      </View>
    </Screen>
  );
}
