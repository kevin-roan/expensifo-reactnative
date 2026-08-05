import { View } from "react-native";
import { Tag } from "phosphor-react-native";

import { AppText, Chip } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./RecordFields.styles";

type TagsSectionProps = {
  tags: string[];
  suggested: string[];
  onToggle: (tag: string) => void;
  onOpenPicker: () => void;
};

/** The record's tags, with one-tap chips for what it probably wants. */
export function TagsSection({
  tags,
  suggested,
  onToggle,
  onOpenPicker,
}: TagsSectionProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <View style={styles.leading}>
          <Tag size={theme.iconSize.md} color={theme.colors.icon} />
        </View>
        <View style={[styles.half, styles.chips]}>
          {tags.length === 0 ? (
            <Chip label={editorCopy.addTags} onPress={onOpenPicker} />
          ) : (
            <>
              {tags.map((tag) => (
                <Chip key={tag} label={tag} selected onPress={() => onToggle(tag)} />
              ))}
              <Chip label="+" onPress={onOpenPicker} />
            </>
          )}
        </View>
      </View>

      {suggested.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="caption" color="textTertiary">
            {editorCopy.suggestedTags}
          </AppText>
          <View style={styles.chips}>
            {suggested.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="sm"
                onPress={() => onToggle(tag)}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
