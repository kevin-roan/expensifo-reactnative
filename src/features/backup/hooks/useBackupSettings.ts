import { useCallback } from "react";

import { pruneBackups, type BackupRetention } from "@/db/repositories/backup";
import { usePreference, usePreferencesStore } from "@/store/preferences";
import { retentionOptions } from "../copy";

const isRetention = (value: string): value is BackupRetention =>
  value === "never" || value === "weekly" || value === "monthly";

const asRetention = (value: string): BackupRetention =>
  isRetention(value) ? value : "never";

/**
 * The automatic-backup preferences. Both persist through the preferences
 * store; changing either prunes straight away, so a shortened retention window
 * takes effect without waiting for the next app start.
 */
export function useBackupSettings() {
  const automaticEnabled = usePreference("enableAutomaticBackup");
  const stored = usePreference("backupRetentionPeriod");
  const setPreference = usePreferencesStore((state) => state.set);

  const retention = asRetention(stored);

  const setAutomaticEnabled = useCallback(
    async (next: boolean) => {
      await setPreference("enableAutomaticBackup", next);
      if (next) await pruneBackups(asRetention(stored));
    },
    [setPreference, stored],
  );

  const setRetention = useCallback(
    async (next: string) => {
      const value = asRetention(next);
      await setPreference("backupRetentionPeriod", value);
      if (automaticEnabled) await pruneBackups(value);
    },
    [automaticEnabled, setPreference],
  );

  const retentionLabel =
    retentionOptions.find((option) => option.value === retention)?.label ??
    retentionOptions[0].label;

  return {
    automaticEnabled,
    setAutomaticEnabled,
    retention,
    retentionLabel,
    setRetention,
  };
}
