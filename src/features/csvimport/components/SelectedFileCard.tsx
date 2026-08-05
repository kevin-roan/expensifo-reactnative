import { View } from "react-native";
import { FileCsv, X } from "phosphor-react-native";

import { AppText, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./SelectedFileCard.styles";

type SelectedFileCardProps = {
  fileName: string;
  sizeLabel: string;
};

/** Filled state of the drop zone — one picked file with a clear action. */
export function SelectedFileCard({
  fileName,
  sizeLabel,
}: SelectedFileCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.selected}>
      <View style={styles.tile}>
        <FileCsv size={theme.iconSize.md} color={theme.colors.icon} weight="regular" />
      </View>
      <View style={styles.selectedBody}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {fileName}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {sizeLabel}
        </AppText>
      </View>
      <IconButton variant="outline" size="sm">
        <X size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
      </IconButton>
    </View>
  );
}
