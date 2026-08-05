import { Tag as TagGlyph } from "phosphor-react-native";

import { AppText, ListRow } from "@/components/ui";
import type { Tag } from "@/models";
import { useTheme } from "@/theme";

type TagListRowProps = {
  tag: Tag;
  onPress?: () => void;
};

/** One tag row: label glyph, tag name and its usage count. */
export function TagListRow({ tag, onPress }: TagListRowProps) {
  const theme = useTheme();

  return (
    <ListRow
      title={tag.name}
      left={<TagGlyph size={theme.iconSize.md} color={theme.colors.icon} />}
      right={
        <AppText variant="caption" color="textTertiary">
          {tag.usageLabel}
        </AppText>
      }
      onPress={onPress}
    />
  );
}
