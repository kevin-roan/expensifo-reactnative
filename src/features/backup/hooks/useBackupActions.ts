import { useCallback, useState } from "react";

import {
  createBackup,
  deleteAllBackups,
  deleteBackup,
  restoreBackup,
} from "@/db/repositories/backup";
import { backupCopy } from "../copy";
import { describeRestore, type BackupResult, type BackupRunner } from "./backupRun";
import type { BackupListItem } from "./useBackupList";
import { useBackupFiles } from "./useBackupFiles";

/** Which sheet is on screen. Only one may be open at a time. */
export type BackupDialog = "menu" | "restore" | "delete" | "deleteAll" | "retention";

export type { BackupResult, BackupRunner } from "./backupRun";

const messageOf = (cause: unknown): string =>
  cause instanceof Error ? cause.message : String(cause);

/**
 * The screen's imperative side: which sheet is open, which backup it refers to,
 * and the create / restore / delete calls with their confirmations. Every
 * action closes its sheet first, then reports through the result sheet.
 */
export function useBackupActions() {
  const [dialog, setDialog] = useState<BackupDialog | null>(null);
  const [selected, setSelected] = useState<BackupListItem | null>(null);
  const [result, setResult] = useState<BackupResult | null>(null);
  const [busy, setBusy] = useState(false);

  const close = useCallback(() => setDialog(null), []);
  const dismissResult = useCallback(() => setResult(null), []);

  const openMenu = useCallback((entry: BackupListItem) => {
    setSelected(entry);
    setDialog("menu");
  }, []);

  const open = useCallback((next: BackupDialog) => setDialog(next), []);

  const run = useCallback<BackupRunner>(async (operation) => {
    setDialog(null);
    setBusy(true);
    try {
      const outcome = await operation();
      if (outcome !== null) setResult(outcome);
    } catch (cause) {
      setResult({ title: backupCopy.failureTitle, body: messageOf(cause) });
    } finally {
      setBusy(false);
    }
  }, []);

  const files = useBackupFiles(run);

  const create = useCallback(
    () =>
      run(async () => {
        await createBackup({ isAuto: false });
        return { title: backupCopy.createDoneTitle, body: backupCopy.createDoneBody };
      }),
    [run],
  );

  const confirmRestore = useCallback(() => {
    const target = selected;
    if (target === null) return;
    return run(async () => ({
      title: backupCopy.restoreDoneTitle,
      body: describeRestore(await restoreBackup(target.id)),
    }));
  }, [run, selected]);

  const confirmDelete = useCallback(() => {
    const target = selected;
    if (target === null) return;
    return run(async () => {
      await deleteBackup(target.id);
      return { title: backupCopy.deleteDoneTitle, body: `${target.name} was deleted.` };
    });
  }, [run, selected]);

  const confirmDeleteAll = useCallback(
    () =>
      run(async () => {
        await deleteAllBackups();
        return {
          title: backupCopy.deleteAllLabel,
          body: "Every stored backup was deleted.",
        };
      }),
    [run],
  );

  return {
    dialog,
    selected,
    result,
    busy,
    /** Share, save and restore-from-file — everything that touches a file. */
    files,
    open,
    openMenu,
    close,
    dismissResult,
    create,
    confirmRestore,
    confirmDelete,
    confirmDeleteAll,
  };
}
