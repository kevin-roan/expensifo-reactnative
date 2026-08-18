import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  Button,
  Divider,
  Screen,
  ScreenHeader,
  SectionHeader,
  SettingGroup,
  SettingNavRow,
  SettingToggleRow,
} from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { BackupActionCard } from "../components/BackupActionCard";
import { BackupFilesGroup } from "../components/BackupFilesGroup";
import { BackupList } from "../components/BackupList";
import { BackupSheets } from "../components/BackupSheets";
import { backupCopy } from "../copy";
import { useBackupActions } from "../hooks/useBackupActions";
import { useBackupList } from "../hooks/useBackupList";
import { useBackupSettings } from "../hooks/useBackupSettings";
import { createStyles } from "./BackupScreen.styles";

/**
 * Backup page. A backup is a row in the app's own database — the screen
 * creates, lists, restores and deletes those — and the Files group is the same
 * payload as a document: exported to be shared or saved, or read back from one.
 */
export function BackupScreen() {
  const styles = useThemedStyles(createStyles);
  const { entries, loading, lastBackupLabel } = useBackupList();
  const settings = useBackupSettings();
  const actions = useBackupActions();

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title={backupCopy.screenTitle} onBack={() => router.back()} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <BackupActionCard
          lastBackupLabel={lastBackupLabel}
          busy={actions.busy}
          onCreate={actions.create}
        />

        <BackupFilesGroup files={actions.files} busy={actions.busy} />

        <SettingGroup title={backupCopy.automaticGroupTitle}>
          <SettingToggleRow
            icon="refresh"
            title={backupCopy.automaticToggleTitle}
            subtitle={backupCopy.automaticToggleSubtitle}
            value={settings.automaticEnabled}
            onValueChange={(next) => void settings.setAutomaticEnabled(next)}
          />
          {settings.automaticEnabled ? (
            <>
              <Divider inset />
              <SettingNavRow
                icon="recurring"
                title={backupCopy.retentionRowTitle}
                subtitle={backupCopy.retentionRowSubtitle}
                value={settings.retentionLabel}
                onPress={() => actions.open("retention")}
              />
            </>
          ) : null}
        </SettingGroup>

        <View style={styles.section}>
          <SectionHeader title={backupCopy.entriesSectionTitle} variant="overline" />
          <BackupList entries={entries} loading={loading} onSelect={actions.openMenu} />
          {entries.length > 0 ? (
            <Button
              label={backupCopy.deleteAllLabel}
              variant="destructive"
              size="md"
              fullWidth
              onPress={() => actions.open("deleteAll")}
            />
          ) : null}
        </View>
      </ScrollView>

      <BackupSheets actions={actions} settings={settings} />
    </Screen>
  );
}
