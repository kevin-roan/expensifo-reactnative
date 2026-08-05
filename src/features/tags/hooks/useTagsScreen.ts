import { useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";

import {
  deleteTags,
  getTagUsageCounts,
  InvalidTagNameError,
  isValidTagName,
  renameTag,
} from "@/db/repositories/tags";
import { useDbQuery } from "@/hooks/useDbQuery";

/** One row of the tags list, pre-formatted for display. */
export type TagRowModel = {
  name: string;
  usageLabel: string;
};

const INVALID_NAME_MESSAGE = "A tag must be a single word, without spaces or commas.";

function usageLabel(count: number): string {
  return count === 1 ? "1 record" : `${count} records`;
}

/**
 * Everything the tags page needs: the live list, the multi-selection the app
 * bar reflects, and the rename / delete writes behind it.
 */
export function useTagsScreen() {
  const query = useDbQuery(() => getTagUsageCounts(), ["tags"]);

  const [selected, setSelected] = useState<string[]>([]);
  const [renameVisible, setRenameVisible] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);

  const tags = useMemo<TagRowModel[]>(
    () => (query.data ?? []).map((usage) => ({
      name: usage.tag,
      usageLabel: usageLabel(usage.recordCount),
    })),
    [query.data],
  );

  const clearSelection = useCallback(() => setSelected([]), []);

  const toggle = useCallback((name: string) => {
    setSelected((current) =>
      current.includes(name)
        ? current.filter((entry) => entry !== name)
        : [...current, name],
    );
  }, []);

  /** A tap only toggles while the long-press has already opened select mode. */
  const pressTag = useCallback(
    (name: string) => {
      setSelected((current) => {
        if (current.length === 0) return current;
        return current.includes(name)
          ? current.filter((entry) => entry !== name)
          : [...current, name];
      });
    },
    [],
  );

  const openRename = useCallback(() => {
    if (selected.length !== 1) return;
    setRenameValue(selected[0]);
    setRenameError(null);
    setRenameVisible(true);
  }, [selected]);

  const closeRename = useCallback(() => {
    setRenameVisible(false);
    setRenameError(null);
  }, []);

  const changeRenameValue = useCallback((next: string) => {
    setRenameValue(next);
    setRenameError(null);
  }, []);

  const submitRename = useCallback(async () => {
    const original = selected[0];
    if (original === undefined) return;

    const target = renameValue.trim();
    if (target.length === 0 || !isValidTagName(target)) {
      setRenameError(INVALID_NAME_MESSAGE);
      return;
    }

    try {
      await renameTag(original, target);
      setRenameVisible(false);
      setRenameError(null);
      clearSelection();
    } catch (cause) {
      setRenameError(
        cause instanceof InvalidTagNameError
          ? cause.message
          : "The tag could not be renamed.",
      );
    }
  }, [clearSelection, renameValue, selected]);

  const confirmDelete = useCallback(() => {
    const names = selected;
    if (names.length === 0) return;

    Alert.alert(
      names.length === 1 ? "Delete tag" : "Delete tags",
      names.length === 1
        ? "Are you sure you want to delete this tag? The records keep their other tags."
        : `Are you sure you want to delete these ${names.length} tags? The records keep their other tags.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void deleteTags(names).then(clearSelection);
          },
        },
      ],
    );
  }, [clearSelection, selected]);

  return {
    tags,
    loading: query.loading,
    selected,
    selectionMode: selected.length > 0,
    isSelected: (name: string) => selected.includes(name),
    toggle,
    pressTag,
    clearSelection,
    renameVisible,
    renameValue,
    renameError,
    openRename,
    closeRename,
    changeRenameValue,
    submitRename,
    confirmDelete,
  };
}
