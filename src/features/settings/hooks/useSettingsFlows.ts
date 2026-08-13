import { useCallback, useState } from "react";

import { deleteAllData, restoreBackup } from "@/db/repositories/backup";
import { useBackupList, type BackupListItem } from "@/features/backup";

/** Which sheet the settings root currently shows. */
export type SettingsDialog = "deleteConfirm" | "restorePick" | null;

/** The OK-only result sheet's content. */
export type SettingsResult = { title: string; body: string };

/**
 * The settings root's two imperative flows, matching the reference:
 * "Restore Backup" picks a stored backup and restores it straight away, and
 * "Delete" asks once ("Critical action") then reports "Data is deleted".
 */
export function useSettingsFlows() {
  const { entries } = useBackupList();
  const [dialog, setDialog] = useState<SettingsDialog>(null);
  const [result, setResult] = useState<SettingsResult | null>(null);

  const close = useCallback(() => setDialog(null), []);
  const dismissResult = useCallback(() => setResult(null), []);

  const openRestore = useCallback(() => {
    if (entries.length === 0) {
      setResult({
        title: "Restore unsuccessful",
        body: "There is no stored backup to restore. Create one on the Backup page first.",
      });
      return;
    }
    setDialog("restorePick");
  }, [entries.length]);

  const restore = useCallback((entry: BackupListItem) => {
    setDialog(null);
    void restoreBackup(entry.id)
      .then(() => {
        setResult({
          title: "Restore successful",
          body: "The data from the backup are now restored.",
        });
      })
      .catch(() => {
        setResult({
          title: "Restore unsuccessful",
          body: "The backup could not be restored. It may be corrupted.",
        });
      });
  }, []);

  const openDelete = useCallback(() => setDialog("deleteConfirm"), []);

  const confirmDelete = useCallback(() => {
    setDialog(null);
    void (async () => {
      await deleteAllData();
      setResult({ title: "Data is deleted", body: "All the data has been deleted" });
    })();
  }, []);

  return {
    dialog,
    result,
    entries,
    close,
    dismissResult,
    openRestore,
    restore,
    openDelete,
    confirmDelete,
  };
}
