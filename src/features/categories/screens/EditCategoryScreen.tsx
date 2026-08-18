import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Archive, BoxArrowUp, DotsThreeVertical, Trash } from "phosphor-react-native";

import {
  ActionSheet,
  AppText,
  Button,
  IconButton,
  IconTile,
  Screen,
  ScreenFooter,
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

/** Create / edit a category: name beside its preview, icon, archive, delete. */
export function EditCategoryScreen({ categoryName, kind }: EditCategoryScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const editor = useCategoryEditor(categoryName, kind);
  const [menuVisible, setMenuVisible] = useState(false);

  const ArchiveIcon = editor.category?.isArchived ? BoxArrowUp : Archive;

  return (
    <Screen
      scroll
      // `ScreenFooter` pays the home-indicator inset, so the screen takes only
      // the top edge and the bottom one is counted exactly once.
      edges={["top"]}
      contentContainerStyle={styles.content}
      footer={
        <ScreenFooter>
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
        </ScreenFooter>
      }
    >
      <ScreenHeader
        centered
        title="Edit category"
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
              <IconButton variant="surface" onPress={() => setMenuVisible(true)}>
                <DotsThreeVertical
                  size={theme.iconSize.md}
                  color={theme.colors.icon}
                  weight="bold"
                />
              </IconButton>
            </>
          ) : undefined
        }
      />

      {/* The reference asks for the name first: a "Name" section at the top,
          with the category preview inline beside the text field. */}
      <View style={styles.nameSection}>
        <AppText variant="label" color="textSecondary">
          Name
        </AppText>
        <View style={styles.nameRow}>
          <IconTile name={editor.icon} size="lg" variant="inverse" />
          <TextField
            placeholder="Category name"
            value={editor.name}
            onChangeText={editor.changeName}
            helperText={editor.error ?? undefined}
            autoCapitalize="sentences"
            containerStyle={styles.nameField}
          />
        </View>
      </View>

      <View style={styles.iconSection}>
        {/* A field label, not a section header — the same treatment the wallet
            editor's icon picker and every `TextField` label use. */}
        <AppText variant="label" color="textSecondary">
          Icon
        </AppText>
        <IconPickerGrid selected={editor.icon} onSelect={editor.setIcon} />
      </View>

      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        actions={[
          {
            key: "delete",
            label: "Delete",
            icon: Trash,
            onPress: () => {
              void editor.remove();
            },
          },
        ]}
      />
    </Screen>
  );
}
