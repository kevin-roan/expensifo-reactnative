import { View } from "react-native";

import { AppText, Chip, FieldRow } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./RecordFields.styles";

type TagsRowProps = {
  tags: string[];
  /** False in the read-only view: chips render inert, nothing can be added. */
  editable?: boolean;
  onToggle: (tag: string) => void;
  onOpenPicker: () => void;
};

/**
 * The record's tags, as a row of the field group.
 *
 * It belongs inside the group rather than beside it: it carries the same
 * leading tile and the same row geometry as the category and wallet rows, and
 * a row that looks like a group member but sits outside the card reads as a
 * mistake. Only the *suggestions* hang below the group, since they are an
 * offer rather than a field.
 */
export function TagsRow({ tags, editable = true, onToggle, onOpenPicker }: TagsRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <FieldRow icon="tag">
      <View style={styles.chips}>
        {tags.length === 0 ? (
          editable ? (
            <Chip label={editorCopy.addTags} onPress={onOpenPicker} />
          ) : (
            <AppText variant="bodyMedium" color="textTertiary">
              {editorCopy.noTags}
            </AppText>
          )
        ) : (
          <>
            {tags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                selected
                onPress={editable ? () => onToggle(tag) : undefined}
              />
            ))}
            {editable ? <Chip label="+" onPress={onOpenPicker} /> : null}
          </>
        )}
      </View>
    </FieldRow>
  );
}

type TagSuggestionsProps = {
  suggested: string[];
  onToggle: (tag: string) => void;
};

/** One-tap chips for the tags this record probably wants. */
export function TagSuggestions({ suggested, onToggle }: TagSuggestionsProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.suggestions}>
      <AppText variant="caption" color="textTertiary">
        {editorCopy.suggestedTags}
      </AppText>
      <View style={styles.chips}>
        {suggested.map((tag) => (
          <Chip key={tag} label={tag} size="sm" onPress={() => onToggle(tag)} />
        ))}
      </View>
    </View>
  );
}
