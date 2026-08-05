/**
 * Copy and static option sets for the backup & restore screen.
 * Imported directly — `src/placeholders/index.ts` stays untouched.
 */
import type { SelectOption } from "@/models";

export const backupCopy = {
  screenTitle: "Backup & restore",
  heroTitle: "Back up your data",
  heroCaption:
    "A backup is a single file holding every record, wallet and category. Keep it somewhere safe — restoring replaces what is on this device.",
  heroActionLabel: "Create backup now",
  lastBackupLabel: "Last backup: 14 July 2023, 08:10",
  progressTitle: "Backing up…",
  progressCaption: "Writing records to expensifo-2023-07-25.sqlite",
  automaticGroupTitle: "Automatic backups",
  automaticToggleTitle: "Automatic backups",
  automaticToggleSubtitle: "Create a backup on a schedule",
  frequencyRowTitle: "Frequency",
  frequencyRowSubtitle: "How often a backup is created",
  retentionRowTitle: "Retention",
  retentionRowSubtitle: "How many backups are kept on device",
  frequencySheetTitle: "Backup frequency",
  retentionSheetTitle: "Backup retention",
  entriesSectionTitle: "Backups on this device",
  entryMenuTitle: "Backup file",
  restoreSectionTitle: "Restore",
  restoreCaption:
    "Load a backup file from storage, or replace everything on this device with the selected backup.",
  restoreFromFileLabel: "Restore from file",
  restoreReplaceLabel: "Restore & replace all data",
  restoreConfirmTitle: "Replace all data?",
  restoreConfirmBody:
    "Every record, wallet and category on this device is removed and rebuilt from the backup file. This cannot be undone.",
  restoreConfirmCancelLabel: "Cancel",
  restoreConfirmConfirmLabel: "Restore & replace",
  emptyTitle: "No backups yet",
  emptyDescription: "Create your first backup to keep a copy of your records on this device.",
  emptyActionLabel: "Create backup now",
};

export const backupFrequencyOptions: SelectOption[] = [
  { key: "daily", label: "Every day", description: "Runs overnight" },
  { key: "weekly", label: "Every week", description: "Runs every Monday" },
  { key: "biweekly", label: "Every 2 weeks" },
  { key: "monthly", label: "Every month", description: "Runs on the 1st" },
];

export type BackupEntryAction = "restore" | "share" | "delete";

export const backupEntryActions: { key: BackupEntryAction; label: string; description: string }[] = [
  { key: "restore", label: "Restore this backup", description: "Replace current data" },
  { key: "share", label: "Share file", description: "Send the backup elsewhere" },
  { key: "delete", label: "Delete backup", description: "Remove it from this device" },
];
