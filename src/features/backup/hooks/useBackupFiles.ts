import { useCallback } from "react";

import { buildBackupDocument, restoreBackupFromText } from "@/db/repositories/backupFile";
import { getAllRecords } from "@/db/repositories/records";
import { buildRecordsCsv, toCsvExportRecord } from "@/lib/csv/serialize";
import {
  describeFileError,
  FILE_KINDS,
  pickTextFile,
  saveToPickedFolder,
  shareFile,
  stageForSharing,
} from "@/services";

import { backupCopy } from "../copy";
import { describeRestore, type BackupResult, type BackupRunner } from "./backupRun";

/** The exported CSV's name. Fixed, so a second export replaces the first. */
const CSV_FILE_NAME = "expensifo_records.csv";

/**
 * Everything on this screen that touches a file: writing a backup out to be
 * shared or saved, reading one back in, and exporting the records as CSV.
 *
 * It owns no state. `run` — the screen's one runner — supplies the busy flag
 * and the result sheet, so a file action reports exactly the way creating or
 * deleting a backup does. Returning `null` from an operation says nothing at
 * all, which is what a dismissed picker or share sheet deserves.
 */
export function useBackupFiles(run: BackupRunner) {
  /** Writes the current database out and hands the file to the share sheet. */
  const shareBackup = useCallback(
    () =>
      run(async (): Promise<BackupResult | null> => {
        const document = await buildBackupDocument(null);
        try {
          const staged = stageForSharing(document.fileName, document.json);
          await shareFile({
            uri: staged.uri,
            ...FILE_KINDS.json,
            dialogTitle: backupCopy.shareBackupDialogTitle,
          });
          return null;
        } catch (cause) {
          throw new Error(describeFileError(cause, backupCopy.shareFailedBody));
        }
      }),
    [run],
  );

  /** Writes the current database into a folder the user chooses. */
  const saveBackup = useCallback(
    () =>
      run(async (): Promise<BackupResult | null> => {
        const document = await buildBackupDocument(null);
        const saved = await saveToPickedFolder(
          document.fileName,
          document.json,
          FILE_KINDS.json.mimeType,
        );
        if (saved === null) return null;
        return {
          title: backupCopy.saveDoneTitle,
          body: `${saved.name} ${backupCopy.saveDoneBodySuffix}`,
        };
      }),
    [run],
  );

  /** Picks a backup file and merges it, exactly as a stored backup would be. */
  const restoreFromFile = useCallback(
    () =>
      run(async (): Promise<BackupResult | null> => {
        const picked = await pickTextFile("json");
        if (picked === null) return null;
        return {
          title: backupCopy.restoreDoneTitle,
          body: describeRestore(await restoreBackupFromText(picked.text)),
        };
      }),
    [run],
  );

  /** Every record as CSV, handed to the share sheet. */
  const shareRecordsCsv = useCallback(
    () =>
      run(async (): Promise<BackupResult | null> => {
        const records = await getAllRecords();
        if (records.length === 0) {
          return {
            title: backupCopy.csvEmptyTitle,
            body: backupCopy.csvEmptyBody,
          };
        }

        try {
          const csv = buildRecordsCsv(records.map(toCsvExportRecord));
          const staged = stageForSharing(CSV_FILE_NAME, csv);
          await shareFile({
            uri: staged.uri,
            ...FILE_KINDS.csv,
            dialogTitle: backupCopy.shareCsvDialogTitle,
          });
          return null;
        } catch (cause) {
          throw new Error(describeFileError(cause, backupCopy.shareFailedBody));
        }
      }),
    [run],
  );

  return { shareBackup, saveBackup, restoreFromFile, shareRecordsCsv };
}
