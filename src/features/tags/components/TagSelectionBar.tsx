import { View } from "react-native";
import { PencilSimple, Trash, X } from "phosphor-react-native";

import { AppText, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./TagSelectionBar.styles";

type TagSelectionBarProps = {
  count: number;
  onClose: () => void;
  onRename: () => void;
  onDelete: () => void;
};

/** The selection app bar: close, "N selected", rename and delete. */
export function TagSelectionBar({
  count,
  onClose,
  onRename,
  onDelete,
}: TagSelectionBarProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.bar}>
      <IconButton variant="surface" onPress={onClose}>
        <X size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      </IconButton>

      <AppText variant="h3" numberOfLines={1} style={styles.title}>
        {`${count} selected`}
      </AppText>

      <View style={styles.actions}>
        <IconButton variant="surface" disabled={count !== 1} onPress={onRename}>
          <PencilSimple size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
        <IconButton variant="surface" onPress={onDelete}>
          <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
      </View>
    </View>
  );
}
