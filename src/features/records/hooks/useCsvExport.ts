import { useCallback, useState } from "react";
import { Alert } from "react-native";

import type { Record as DomainRecord } from "@/db/repositories/records";
import { buildRecordsCsv, toCsvExportRecord } from "@/lib/csv/serialize";
import { describeFileError, FILE_KINDS, shareFile, stageForSharing } from "@/services";

import { recordsCopy } from "../copy";

/** The exported file's name. Fixed, so a second export replaces the first. */
const CSV_FILE_NAME = "expensifo_records.csv";

export type CsvExport = {
  /** True while the file is being written and the share sheet opened. */
  busy: boolean;
  exportCsv: () => void;
};

/**
 * Exports the records the home tab is currently showing.
 *
 * The reference puts this on the records tab's overflow menu and exports the
 * FILTERED set, not the whole database — what you are looking at is what you
 * get. The backup screen keeps its own whole-database export beside the other
 * file actions; both share one writer, so the two files have one format.
 *
 * A projected future occurrence has no stored row, so it is left out: a CSV
 * naming a record that does not exist would re-import as a duplicate.
 */
export function useCsvExport(records: readonly DomainRecord[]): CsvExport {
  const [busy, setBusy] = useState(false);

  const exportCsv = useCallback(() => {
    if (busy) return;

    const stored = records.filter((record) => !record.isFutureRecord);
    if (stored.length === 0) {
      Alert.alert(recordsCopy.csvEmptyTitle, recordsCopy.csvEmptyBody, [{ text: "OK" }]);
      return;
    }

    setBusy(true);
    void (async () => {
      try {
        const csv = buildRecordsCsv(stored.map(toCsvExportRecord));
        const staged = stageForSharing(CSV_FILE_NAME, csv);
        await shareFile({
          uri: staged.uri,
          ...FILE_KINDS.csv,
          dialogTitle: recordsCopy.csvShareDialogTitle,
        });
      } catch (cause) {
        // Never a silent no-op: the menu item has to say why nothing happened.
        Alert.alert(
          recordsCopy.csvFailedTitle,
          describeFileError(cause, recordsCopy.csvFailedBody),
          [{ text: "OK" }],
        );
      } finally {
        setBusy(false);
      }
    })();
  }, [busy, records]);

  return { busy, exportCsv };
}
