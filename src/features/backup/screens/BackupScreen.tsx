import { Fragment, useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  AppText,
  Button,
  Card,
  Divider,
  Screen,
  ScreenHeader,
  SectionHeader,
  SettingGroup,
  SettingNavRow,
  SettingToggleRow,
} from "@/components/ui";
import { backupCopy, backupFrequencyOptions } from "@/placeholders/backup";
import { backupEntries, backupRetentionOptions } from "@/placeholders/settings";
import { useThemedStyles } from "@/theme";
import { BackupActionCard } from "../components/BackupActionCard";
import { BackupEntryMenuSheet } from "../components/BackupEntryMenuSheet";
import { BackupEntryRow } from "../components/BackupEntryRow";
import { BackupOptionSheet } from "../components/BackupOptionSheet";
import { RestoreConfirmSheet } from "../components/RestoreConfirmSheet";
import { createStyles } from "./BackupScreen.styles";

/** Backup page: create a backup, schedule settings, stored files and restore. */
export function BackupScreen() {
  const styles = useThemedStyles(createStyles);
  const [frequencySheetVisible, setFrequencySheetVisible] = useState(false);
  const [retentionSheetVisible, setRetentionSheetVisible] = useState(false);
  const [entryMenuVisible, setEntryMenuVisible] = useState(false);
  const [restoreConfirmVisible, setRestoreConfirmVisible] = useState(false);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title={backupCopy.screenTitle} onBack={() => router.back()} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <BackupActionCard
          title={backupCopy.heroTitle}
          caption={backupCopy.heroCaption}
          actionLabel={backupCopy.heroActionLabel}
          lastBackupLabel={backupCopy.lastBackupLabel}
        />

        <SettingGroup title={backupCopy.automaticGroupTitle}>
          <SettingToggleRow
            icon="refresh"
            title={backupCopy.automaticToggleTitle}
            subtitle={backupCopy.automaticToggleSubtitle}
            value
          />
          <Divider inset />
          <SettingNavRow
            icon="recurring"
            title={backupCopy.frequencyRowTitle}
            subtitle={backupCopy.frequencyRowSubtitle}
            value={backupFrequencyOptions[1].label}
            onPress={() => setFrequencySheetVisible(true)}
          />
          <Divider inset />
          <SettingNavRow
            icon="savings"
            title={backupCopy.retentionRowTitle}
            subtitle={backupCopy.retentionRowSubtitle}
            value={backupRetentionOptions[0].label}
            onPress={() => setRetentionSheetVisible(true)}
          />
        </SettingGroup>

        <View style={styles.section}>
          <SectionHeader title={backupCopy.entriesSectionTitle} variant="overline" />
          <Card padded={false} radiusKey="lg" style={styles.listCard}>
            {backupEntries.map((entry, index) => (
              <Fragment key={entry.id}>
                {index > 0 ? <Divider /> : null}
                <BackupEntryRow entry={entry} onPress={() => setEntryMenuVisible(true)} />
              </Fragment>
            ))}
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeader title={backupCopy.restoreSectionTitle} variant="overline" />
          <AppText variant="body" color="textSecondary">
            {backupCopy.restoreCaption}
          </AppText>
          <View style={styles.restoreActions}>
            <Button label={backupCopy.restoreFromFileLabel} variant="outline" size="md" fullWidth />
            <Button
              label={backupCopy.restoreReplaceLabel}
              variant="destructive"
              size="md"
              fullWidth
              onPress={() => setRestoreConfirmVisible(true)}
            />
          </View>
        </View>
      </ScrollView>

      <BackupOptionSheet
        visible={frequencySheetVisible}
        title={backupCopy.frequencySheetTitle}
        options={backupFrequencyOptions}
        selectedKey={backupFrequencyOptions[1].key}
        onClose={() => setFrequencySheetVisible(false)}
      />

      <BackupOptionSheet
        visible={retentionSheetVisible}
        title={backupCopy.retentionSheetTitle}
        options={backupRetentionOptions}
        selectedKey={backupRetentionOptions[0].key}
        onClose={() => setRetentionSheetVisible(false)}
      />

      <BackupEntryMenuSheet
        visible={entryMenuVisible}
        title={backupCopy.entryMenuTitle}
        fileName={backupEntries[0].fileName}
        onClose={() => setEntryMenuVisible(false)}
      />

      <RestoreConfirmSheet
        visible={restoreConfirmVisible}
        title={backupCopy.restoreConfirmTitle}
        body={backupCopy.restoreConfirmBody}
        cancelLabel={backupCopy.restoreConfirmCancelLabel}
        confirmLabel={backupCopy.restoreConfirmConfirmLabel}
        onCancel={() => setRestoreConfirmVisible(false)}
        onConfirm={() => setRestoreConfirmVisible(false)}
      />
    </Screen>
  );
}
