import { View } from "react-native";
import { Archive, DotsThreeVertical } from "phosphor-react-native";

import { Badge, IconButton, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { backupCopy } from "../copy";
import type { BackupListItem } from "../hooks/useBackupList";
import { createStyles } from "./BackupEntryRow.styles";

type BackupEntryRowProps = {
  entry: BackupListItem;
  onPress: () => void;
};

/** One stored backup: its name, when it was taken and how large it is. */
export function BackupEntryRow({ entry, onPress }: BackupEntryRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ListRow
      title={entry.name}
      subtitle={`${entry.createdAtLabel} · ${entry.sizeLabel}`}
      left={
        <View style={styles.tile}>
          <Archive size={theme.iconSize.sm} color={theme.colors.icon} weight="regular" />
        </View>
      }
      right={
        <View style={styles.trailing}>
          {entry.isAuto ? <Badge label={backupCopy.autoBadge} /> : null}
          <IconButton variant="plain" size="sm" onPress={onPress}>
            <DotsThreeVertical
              size={theme.iconSize.md}
              color={theme.colors.iconMuted}
              weight="bold"
            />
          </IconButton>
        </View>
      }
      onPress={onPress}
    />
  );
}
