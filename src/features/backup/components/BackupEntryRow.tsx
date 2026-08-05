import { View } from "react-native";
import { DotsThreeVertical, FloppyDisk } from "phosphor-react-native";

import { IconButton, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import type { BackupEntry } from "@/models";
import { createStyles } from "./BackupEntryRow.styles";

type BackupEntryRowProps = {
  entry: BackupEntry;
  onPress?: () => void;
};

/** One backup file stored on the device, with an overflow menu trigger. */
export function BackupEntryRow({ entry, onPress }: BackupEntryRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);


  return (
    <ListRow
      title={entry.fileName}
      subtitle={`${entry.sizeLabel} · ${entry.createdAtLabel}`}
      left={
        <View style={styles.tile}>
          <FloppyDisk size={theme.iconSize.sm} color={theme.colors.icon} weight="regular" />
        </View>
      }
      right={
        <IconButton variant="plain" size="sm" onPress={onPress}>
          <DotsThreeVertical
            size={theme.iconSize.md}
            color={theme.colors.iconMuted}
            weight="bold"
          />
        </IconButton>
      }
      onPress={onPress}
    />
  );
}
