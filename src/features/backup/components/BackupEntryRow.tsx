import { Pressable, View } from "react-native";
import { Archive, DotsThreeVertical } from "phosphor-react-native";

import { AppText, Badge } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { backupCopy } from "../copy";
import type { BackupListItem } from "../hooks/useBackupList";
import { createStyles } from "./BackupEntryRow.styles";

type BackupEntryRowProps = {
  entry: BackupListItem;
  onPress: () => void;
};

/**
 * One stored backup. Every row is the same height and every size sits in the
 * same right-hand column, so the list reads as a table rather than a stack.
 */
export function BackupEntryRow({ entry, onPress }: BackupEntryRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.tile}>
        <Archive size={theme.iconSize.sm} color={theme.colors.icon} weight="regular" />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong" numberOfLines={1} style={styles.name}>
            {entry.name}
          </AppText>
          {entry.isAuto ? <Badge label={backupCopy.autoBadge} /> : null}
        </View>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {entry.createdAtLabel}
        </AppText>
      </View>

      <View style={styles.sizeColumn}>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {entry.sizeLabel}
        </AppText>
      </View>

      {/* Opens restore/delete, so it carries the full 44pt target. */}
      <Pressable
        onPress={onPress}
        hitSlop={theme.layout.hitSlop}
        style={({ pressed }) => [styles.menu, pressed && styles.pressed]}
      >
        <DotsThreeVertical
          size={theme.iconSize.md}
          color={theme.colors.iconMuted}
          weight="bold"
        />
      </Pressable>
    </Pressable>
  );
}
