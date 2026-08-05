import { useMemo } from "react";

import { useDbQuery } from "@/hooks/useDbQuery";
import { listBackups, type BackupSummary } from "@/db/repositories/backup";
import { formatDateTime, roundTo, type FormatSettings } from "@/lib/format";
import { useFormatSettings } from "@/store/preferences";

/** A stored backup as the list renders it — every value pre-formatted. */
export type BackupListItem = {
  id: number;
  name: string;
  createdAtLabel: string;
  sizeLabel: string;
  isAuto: boolean;
};

const SIZE_UNITS = ["B", "kB", "MB", "GB"] as const;
const SIZE_STEP = 1024;

/**
 * A byte count in the largest unit that keeps it readable. The decimal
 * separator follows the user's preference, like every other number in the app.
 */
export function formatSize(bytes: number, settings: FormatSettings): string {
  let value = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  let unit = 0;
  while (value >= SIZE_STEP && unit < SIZE_UNITS.length - 1) {
    value /= SIZE_STEP;
    unit += 1;
  }

  const digits = unit === 0 ? 0 : 1;
  const text = roundTo(value, digits).toFixed(digits);
  const separator = settings.decimalSeparator ?? ".";
  return `${separator === "." ? text : text.replace(".", separator)} ${SIZE_UNITS[unit]}`;
}

const toItem = (backup: BackupSummary, settings: FormatSettings): BackupListItem => ({
  id: backup.id,
  name: backup.name,
  createdAtLabel: formatDateTime(backup.createdAt, settings),
  sizeLabel: formatSize(backup.sizeBytes, settings),
  isAuto: backup.isAuto,
});

/** Newest first, with the newest one's date reused as the "last backup" label. */
export function useBackupList() {
  const settings = useFormatSettings();
  const { data, loading } = useDbQuery(() => listBackups(), ["backups"]);

  const entries = useMemo(
    () => (data ?? []).map((backup) => toItem(backup, settings)),
    [data, settings],
  );

  return {
    entries,
    loading: loading && data === undefined,
    lastBackupLabel: entries.length > 0 ? entries[0].createdAtLabel : null,
  };
}
