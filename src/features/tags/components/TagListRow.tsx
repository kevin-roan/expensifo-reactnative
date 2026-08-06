import { Pressable, View } from "react-native";
import { CheckCircle, CircleIcon, Tag as TagGlyph } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { TagRowModel } from "../hooks/useTagsScreen";
import { createStyles } from "./TagListRow.styles";

type TagListRowProps = {
  tag: TagRowModel;
  selectionMode: boolean;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

/** One tag row: label (or selection) glyph, tag name and its usage count. */
export function TagListRow({
  tag,
  selectionMode,
  selected,
  onPress,
  onLongPress,
}: TagListRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const leading = selectionMode ? (
    selected ? (
      <CheckCircle size={theme.iconSize.md} color={theme.colors.icon} weight="fill" />
    ) : (
      <CircleIcon size={theme.iconSize.md} color={theme.colors.iconMuted} />
    )
  ) : (
    <TagGlyph size={theme.iconSize.md} color={theme.colors.icon} />
  );

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.row,
        selected && styles.rowSelected,
        pressed && styles.rowPressed,
      ]}
    >
      {leading}
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {tag.name}
        </AppText>
      </View>
      <View style={styles.usage}>
        <AppText variant="caption" color="textTertiary">
          {tag.usageLabel}
        </AppText>
      </View>
    </Pressable>
  );
}
