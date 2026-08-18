import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";

import type { IconName } from "@/components/ui/icons";
import type { CategoryKind } from "@/db/enums";
import {
  addCategory,
  archiveCategory,
  CategoryAlreadyExistsError,
  deleteCategory,
  getCategory,
  updateCategory,
} from "@/db/repositories/categories";
import { useDbQuery } from "@/hooks/useDbQuery";

const DEFAULT_ICON: IconName = "other";

/** Two-button confirmation, resolved to the user's answer. */
function confirm(title: string, message?: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: "No", style: "cancel", onPress: () => resolve(false) },
      { text: "Yes", style: "destructive", onPress: () => resolve(true) },
    ]);
  });
}

/**
 * The category form. An existing category is identified by `(name, kind)` — it
 * has no id — so every write carries both halves of the key, and the key the
 * row was loaded with is kept for the update even after the name is edited.
 */
export function useCategoryEditor(existingName: string | undefined, kind: CategoryKind) {
  const { data, loading } = useDbQuery(
    () => (existingName ? getCategory(existingName, kind) : Promise.resolve(null)),
    ["categories"],
    [existingName, kind],
  );
  const category = data ?? null;

  const [name, setName] = useState("");
  const [icon, setIcon] = useState<IconName>(DEFAULT_ICON);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // The form is seeded once; a refetch triggered by another write must not
  // discard what is being typed.
  const seeded = useRef(false);
  useEffect(() => {
    if (!category || seeded.current) return;
    seeded.current = true;
    setName(category.name);
    setIcon(category.icon);
  }, [category]);

  const changeName = useCallback((value: string) => {
    setName(value);
    setError(null);
  }, []);

  const save = useCallback(async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter the category name.");
      return;
    }

    setSaving(true);
    try {
      if (category) {
        await updateCategory(category.name, category.kind, {
          name: trimmed,
          kind: category.kind,
          icon,
          iconEmoji: category.iconEmoji,
          isArchived: category.isArchived,
          sortOrder: category.sortOrder,
        });
      } else {
        await addCategory({ name: trimmed, kind, icon });
      }
      router.back();
    } catch (cause) {
      setError(
        cause instanceof CategoryAlreadyExistsError
          ? `A category named "${cause.categoryName}" already exists.`
          : "The category could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }, [category, icon, kind, name]);

  const toggleArchived = useCallback(async () => {
    if (!category) return;
    const archiving = !category.isArchived;
    // The reference adds the records warning only when archiving.
    const accepted = await confirm(
      archiving
        ? "Do you really want to archive the category?"
        : "Do you really want to unarchive the category?",
      archiving
        ? "Archiving the category will NOT remove the associated records."
        : undefined,
    );
    if (!accepted) return;

    try {
      await archiveCategory(category.name, category.kind, archiving);
      router.back();
    } catch {
      setError("The category could not be archived.");
    }
  }, [category]);

  const remove = useCallback(async () => {
    if (!category) return;
    const accepted = await confirm(
      "Do you really want to delete the category?",
      "Deleting the category will remove all the associated records.",
    );
    if (!accepted) return;

    try {
      await deleteCategory(category.name, category.kind);
      router.back();
    } catch {
      setError("The category could not be deleted.");
    }
  }, [category]);

  return {
    category,
    loading: Boolean(existingName) && loading,
    isEditing: Boolean(existingName),
    name,
    changeName,
    icon,
    setIcon,
    error,
    saving,
    save,
    toggleArchived,
    remove,
  };
}
