import { View } from "react-native";
import { ClockCounterClockwise, FloppyDisk } from "phosphor-react-native";

import { AppText, Button, Card } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { backupCopy } from "../copy";
import { createStyles } from "./BackupActionCard.styles";

type BackupActionCardProps = {
  /** Formatted date of the newest backup, or null when there is none. */
  lastBackupLabel: string | null;
  busy: boolean;
  onCreate: () => void;
};

/** Hero card driving the primary "create a backup" action. */
export function BackupActionCard({ lastBackupLabel, busy, onCreate }: BackupActionCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.wrapper}>
      <Card padded={false} radiusKey="lg" elevated="none" style={styles.card}>
        <View style={styles.body}>
          <View style={styles.tile}>
            <FloppyDisk size={theme.iconSize.lg} color={theme.colors.icon} weight="regular" />
          </View>
          <View style={styles.text}>
            <AppText variant="h3">{backupCopy.heroTitle}</AppText>
            <AppText variant="body" color="textSecondary">
              {backupCopy.heroCaption}
            </AppText>
          </View>
          <Button
            label={busy ? backupCopy.heroBusyLabel : backupCopy.heroActionLabel}
            variant="primary"
            size="md"
            fullWidth
            loading={busy}
            onPress={onCreate}
          />
        </View>
      </Card>

      <View style={styles.footer}>
        <ClockCounterClockwise
          size={theme.iconSize.xs}
          color={theme.colors.iconMuted}
          weight="regular"
        />
        <AppText variant="caption" color="textTertiary">
          {backupCopy.lastBackupPrefix}
          {lastBackupLabel ?? backupCopy.lastBackupNever}
        </AppText>
      </View>
    </View>
  );
}
