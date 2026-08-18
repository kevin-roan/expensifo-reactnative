import { Divider, SettingGroup, SettingNavRow } from "@/components/ui";

import { backupCopy } from "../copy";
import type { useBackupFiles } from "../hooks/useBackupFiles";

type BackupFilesGroupProps = {
  files: ReturnType<typeof useBackupFiles>;
  /** Rows are inert while another action holds the screen. */
  busy: boolean;
};

/**
 * The four things a backup can do with a file: share it, save it, read one
 * back, and — since a CSV is the other document this app can produce — hand
 * the records to the same share sheet.
 */
export function BackupFilesGroup({ files, busy }: BackupFilesGroupProps) {
  const guard = (action: () => void) => (busy ? undefined : action);

  return (
    <SettingGroup title={backupCopy.filesGroupTitle}>
      <SettingNavRow
        icon="parcel"
        title={backupCopy.exportBackupTitle}
        subtitle={backupCopy.exportBackupSubtitle}
        onPress={guard(files.shareBackup)}
      />
      <Divider inset />
      <SettingNavRow
        icon="transfer"
        title={backupCopy.saveBackupTitle}
        subtitle={backupCopy.saveBackupSubtitle}
        onPress={guard(files.saveBackup)}
      />
      <Divider inset />
      <SettingNavRow
        icon="restore"
        title={backupCopy.restoreFileTitle}
        subtitle={backupCopy.restoreFileSubtitle}
        onPress={guard(files.restoreFromFile)}
      />
      <Divider inset />
      <SettingNavRow
        icon="note"
        title={backupCopy.exportCsvTitle}
        subtitle={backupCopy.exportCsvSubtitle}
        onPress={guard(files.shareRecordsCsv)}
      />
    </SettingGroup>
  );
}
