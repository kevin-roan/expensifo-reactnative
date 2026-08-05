import { ActivityIndicator, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { AppText, Card, Divider, EmptyState } from "@/components/ui";
import { motion, useTheme, useThemedStyles } from "@/theme";
import { backupCopy } from "../copy";
import type { BackupListItem } from "../hooks/useBackupList";
import { BackupEntryRow } from "./BackupEntryRow";
import { createStyles } from "./BackupList.styles";

type BackupListProps = {
  entries: BackupListItem[];
  loading: boolean;
  onSelect: (entry: BackupListItem) => void;
};

const enterAnimation = (index: number) =>
  FadeInDown.duration(motion.durations.base)
    .easing(motion.easings.out)
    .delay(motion.staggerDelay(index))
    .withInitialValues({ transform: [{ translateY: motion.distance.sm }] });

/** The stored backups, with the loading and empty states they replace. */
export function BackupList({ entries, loading, onSelect }: BackupListProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  if (loading) {
    return (
      <View style={styles.placeholder}>
        <ActivityIndicator size="small" color={theme.colors.icon} />
        <AppText variant="caption" color="textTertiary">
          {backupCopy.loadingLabel}
        </AppText>
      </View>
    );
  }

  if (entries.length === 0) {
    return (
      <Card padded={false} radiusKey="lg">
        <EmptyState
          icon="savings"
          title={backupCopy.emptyTitle}
          description={backupCopy.emptyDescription}
        />
      </Card>
    );
  }

  return (
    <Card padded={false} radiusKey="lg" style={styles.card}>
      {entries.map((entry, index) => (
        <Animated.View key={entry.id} entering={enterAnimation(index)}>
          {index > 0 ? <Divider /> : null}
          <BackupEntryRow entry={entry} onPress={() => onSelect(entry)} />
        </Animated.View>
      ))}
    </Card>
  );
}
