import { useCallback, useState } from "react";

import {
  createBackup,
  deleteAllBackups,
  deleteBackup,
  restoreBackup,
  type RestoreSummary,
} from "@/db/repositories/backup";
import { backupCopy } from "../copy";
import type { BackupListItem } from "./useBackupList";

/** Which sheet is on screen. Only one may be open at a time. */
export type BackupDialog = "menu" | "restore" | "delete" | "deleteAll" | "retention";

export type BackupResult = { title: string; body: string };

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

/** Joins the non-empty buckets: "12 records, 2 wallets and 3 categories". */
function joinParts(parts: string[]): string {
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** Turns the restore counts into the sentence the result sheet shows. */
function describeRestore(summary: RestoreSummary): string {
  const parts = [
    summary.recordsAdded > 0 ? plural(summary.recordsAdded, "record", "records") : null,
    summary.walletsAdded > 0 ? plural(summary.walletsAdded, "wallet", "wallets") : null,
    summary.categoriesAdded > 0
      ? plural(summary.categoriesAdded, "category", "categories")
      : null,
    summary.patternsAdded > 0
      ? plural(summary.patternsAdded, "recurring pattern", "recurring patterns")
      : null,
  ].filter((part): part is string => part !== null);

  const added =
    parts.length === 0
      ? "Nothing new was added — everything in this backup was already there."
      : `Added ${joinParts(parts)}.`;

  const skipped =
    summary.skipped > 0
      ? ` ${plural(summary.skipped, "entry was", "entries were")} already present and skipped.`
      : "";

  return `${added}${skipped}`;
}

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

  const run = useCallback(
    async (operation: () => Promise<BackupResult>) => {
      setDialog(null);
      setBusy(true);
      try {
        setResult(await operation());
      } catch (cause) {
        setResult({ title: backupCopy.failureTitle, body: messageOf(cause) });
      } finally {
        setBusy(false);
      }
    },
    [],
  );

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
