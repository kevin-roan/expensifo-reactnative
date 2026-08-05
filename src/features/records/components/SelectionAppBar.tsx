import { View } from "react-native";
import { DotsThreeVertical, TrashSimple, X } from "phosphor-react-native";

import { AppText, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./SelectionAppBar.styles";

type SelectionAppBarProps = {
  count: number;
  onClose: () => void;
  onDelete: () => void;
  onMenuPress: () => void;
};

/** Select mode's app bar: close, "N selected", delete and the overflow menu. */
export function SelectionAppBar({
  count,
  onClose,
  onDelete,
  onMenuPress,
}: SelectionAppBarProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.bar}>
      <IconButton variant="plain" onPress={onClose}>
        <X size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      </IconButton>
      <AppText variant="h3" numberOfLines={1} style={styles.title}>
        {`${count} selected`}
      </AppText>
      <IconButton variant="surface" disabled={count === 0} onPress={onDelete}>
        <TrashSimple size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      </IconButton>
      <IconButton variant="surface" onPress={onMenuPress}>
        <DotsThreeVertical size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      </IconButton>
    </View>
  );
}
