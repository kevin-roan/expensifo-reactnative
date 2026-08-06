import { View } from "react-native";
import { router } from "expo-router";
import { Archive, BoxArrowUp, Trash } from "phosphor-react-native";

import {
  AppText,
  Button,
  IconButton,
  IconTile,
  Screen,
  ScreenHeader,
  TextField,
} from "@/components/ui";
import type { CategoryKind } from "@/db/enums";
import { useTheme, useThemedStyles } from "@/theme";

import { IconPickerGrid } from "../components/IconPickerGrid";
import { useCategoryEditor } from "../hooks/useCategoryEditor";
import { createStyles } from "./EditCategoryScreen.styles";

type EditCategoryScreenProps = {
  /** Name of the category being edited; absent when creating a new one. */
  categoryName?: string;
  /** Half of the category key, and the kind a newly created category gets. */
  kind: CategoryKind;
};

/** Create / edit a category: name, icon, archive and delete. */
export function EditCategoryScreen({ categoryName, kind }: EditCategoryScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const editor = useCategoryEditor(categoryName, kind);

  const ArchiveIcon = editor.category?.isArchived ? BoxArrowUp : Archive;

  return (
    <Screen
      scroll
      edges={["top", "bottom"]}
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button
            label="Save"
            variant="primary"
            size="lg"
            fullWidth
            loading={editor.saving}
            onPress={() => {
              void editor.save();
            }}
          />
        </View>
      }
    >
      <ScreenHeader
        centered
        title={editor.isEditing ? "Edit category" : "New category"}
        onBack={() => router.back()}
        right={
          editor.isEditing ? (
            <>
              <IconButton
                variant="surface"
                onPress={() => {
                  void editor.toggleArchived();
                }}
              >
                <ArchiveIcon
                  size={theme.iconSize.md}
                  color={theme.colors.icon}
                  weight="bold"
                />
              </IconButton>
              <IconButton
                variant="surface"
                onPress={() => {
                  void editor.remove();
                }}
              >
                <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
              </IconButton>
            </>
          ) : undefined
        }
      />

      <View style={styles.preview}>
        <IconTile name={editor.icon} size="lg" variant="inverse" />
        <AppText variant="title" align="center" numberOfLines={1}>
          {editor.name.trim() || "New category"}
        </AppText>
      </View>

      <View style={styles.form}>
        <TextField
          label="Name"
          placeholder="Category name"
          value={editor.name}
          onChangeText={editor.changeName}
          helperText={editor.error ?? undefined}
          autoCapitalize="sentences"
        />
      </View>

      <View style={styles.iconSection}>
        {/* A field label, not a section header — the same treatment the wallet
            editor's icon picker and every `TextField` label use. */}
        <AppText variant="label" color="textSecondary">
          Icon
        </AppText>
        <IconPickerGrid selected={editor.icon} onSelect={editor.setIcon} />
      </View>
    </Screen>
  );
}
