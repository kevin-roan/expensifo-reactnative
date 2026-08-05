import { useMemo, useState } from "react";
import { View } from "react-native";

import { AppText, BottomSheet, Button, Chip, TextField } from "@/components/ui";
import { getAllTags, isValidTagName } from "@/db/repositories/tags";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./TagPickerSheet.styles";

type TagPickerSheetProps = {
  visible: boolean;
  selected: string[];
  onToggle: (tag: string) => void;
  onClose: () => void;
};

const NO_TAGS: string[] = [];

/** Search, tap or type a tag. A tag is one word — the repository enforces it. */
export function TagPickerSheet({
  visible,
  selected,
  onToggle,
  onClose,
}: TagPickerSheetProps) {
  const styles = useThemedStyles(createStyles);
  const [search, setSearch] = useState("");
  const { data } = useDbQuery(getAllTags, ["tags", "records"], []);

  const query = search.trim();
  const matches = useMemo(() => {
    const all = data ?? NO_TAGS;
    if (query.length === 0) return all;
    const needle = query.toLowerCase();
    return all.filter((tag) => tag.toLowerCase().includes(needle));
  }, [data, query]);

  const canAdd =
    query.length > 0 && isValidTagName(query) && !matches.includes(query);
  const invalid = query.length > 0 && !isValidTagName(query);

  const add = () => {
    onToggle(query);
    setSearch("");
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editorCopy.tagSheetTitle}
      footer={<Button label={editorCopy.done} fullWidth size="lg" onPress={onClose} />}
    >
      <View style={styles.container}>
        <TextField
          placeholder={editorCopy.tagInputPlaceholder}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          onSubmitEditing={() => canAdd && add()}
          helperText={invalid ? editorCopy.invalidTag : undefined}
        />
        <View style={styles.chips}>
          {canAdd ? <Chip label={`+ ${query}`} onPress={add} /> : null}
          {matches.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              selected={selected.includes(tag)}
              onPress={() => onToggle(tag)}
            />
          ))}
        </View>
        {matches.length === 0 && !canAdd ? (
          <AppText variant="label" color="textTertiary">
            {editorCopy.noTagsYet}
          </AppText>
        ) : null}
      </View>
    </BottomSheet>
  );
}
