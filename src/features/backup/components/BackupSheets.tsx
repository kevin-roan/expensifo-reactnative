import { ArrowCounterClockwise, Trash } from "phosphor-react-native";

import { ActionSheet, ConfirmSheet, OptionSheet } from "@/components/ui";

import { backupCopy, retentionOptions } from "../copy";
import type { useBackupActions } from "../hooks/useBackupActions";
import type { useBackupSettings } from "../hooks/useBackupSettings";

type BackupSheetsProps = {
  actions: ReturnType<typeof useBackupActions>;
  settings: ReturnType<typeof useBackupSettings>;
};

/** Every sheet the backup screen can raise, kept out of the screen body. */
export function BackupSheets({ actions, settings }: BackupSheetsProps) {
  const { dialog, selected, result, open, close, dismissResult } = actions;

  return (
    <>
      <ActionSheet
        visible={dialog === "menu"}
        title={backupCopy.entryMenuTitle}
        message={selected?.name ?? undefined}
        onClose={close}
        actions={[
          {
            key: "restore",
            label: backupCopy.entryRestoreLabel,
            description: backupCopy.entryRestoreDescription,
            icon: ArrowCounterClockwise,
            onPress: () => open("restore"),
          },
          {
            key: "delete",
            label: backupCopy.entryDeleteLabel,
            description: backupCopy.entryDeleteDescription,
            icon: Trash,
            onPress: () => open("delete"),
          },
        ]}
      />

      <ConfirmSheet
        visible={dialog === "restore"}
        title={backupCopy.restoreConfirmTitle}
        body={backupCopy.restoreConfirmBody}
        cancelLabel={backupCopy.cancelLabel}
        confirmLabel={backupCopy.restoreConfirmLabel}
        onConfirm={actions.confirmRestore}
        onCancel={close}
      />

      <ConfirmSheet
        visible={dialog === "delete"}
        title={backupCopy.deleteConfirmTitle}
        body={backupCopy.deleteConfirmBody}
        cancelLabel={backupCopy.cancelLabel}
        confirmLabel={backupCopy.deleteConfirmLabel}
        destructive
        onConfirm={actions.confirmDelete}
        onCancel={close}
      />

      <ConfirmSheet
        visible={dialog === "deleteAll"}
        title={backupCopy.deleteAllConfirmTitle}
        body={backupCopy.deleteAllConfirmBody}
        cancelLabel={backupCopy.cancelLabel}
        confirmLabel={backupCopy.deleteConfirmLabel}
        destructive
        onConfirm={actions.confirmDeleteAll}
        onCancel={close}
      />

      <OptionSheet
        visible={dialog === "retention"}
        title={backupCopy.retentionSheetTitle}
        options={retentionOptions}
        selected={settings.retention}
        onSelect={(value) => {
          close();
          void settings.setRetention(value);
        }}
        onClose={close}
      />

      <ConfirmSheet
        visible={result !== null}
        title={result?.title ?? ""}
        body={result?.body ?? ""}
        confirmLabel={backupCopy.okLabel}
        onConfirm={dismissResult}
        onCancel={dismissResult}
      />
    </>
  );
}
