import type { OptionSheetItem } from "@/components/ui";
import type { BackupRetention } from "@/db/repositories/backup";

/**
 * Every string the backup screen renders.
 *
 * A backup exists in two forms and the copy must not blur them: the automatic
 * one is a row inside the app that never leaves the device, and the exported
 * one is a file the user chooses to share or save. Encryption is still never
 * mentioned — this build has none.
 */
export const backupCopy = {
  screenTitle: "Backup",

  heroTitle: "Create a backup",
  heroCaption:
    "A backup holds everything: records, categories, tags, recurring patterns and every setting. It is stored inside the app, alongside your data, and nothing leaves this device unless you export it.",
  heroActionLabel: "Create backup",
  heroBusyLabel: "Creating…",
  lastBackupPrefix: "Last backup: ",
  lastBackupNever: "none yet",

  automaticGroupTitle: "Automatic",
  automaticToggleTitle: "Automatic backup",
  automaticToggleSubtitle: "Back up automatically when the app is opened",
  retentionRowTitle: "Keep backups for",
  retentionRowSubtitle: "Older automatic backups are removed",
  retentionSheetTitle: "Automatic backup retention",

  filesGroupTitle: "Files",
  exportBackupTitle: "Export backup",
  exportBackupSubtitle: "Share the backup file",
  saveBackupTitle: "Save backup to device",
  saveBackupSubtitle: "Write the backup file to a folder you choose",
  restoreFileTitle: "Restore from file",
  restoreFileSubtitle: "Pick a backup file and merge it into your data",
  exportCsvTitle: "Export records as CSV",
  exportCsvSubtitle: "Share every record as a spreadsheet file",

  shareBackupDialogTitle: "Share backup",
  shareCsvDialogTitle: "Share records",
  shareFailedBody: "The file could not be shared.",
  saveDoneTitle: "Backup saved",
  saveDoneBodySuffix: "was written to the folder you chose.",
  csvEmptyTitle: "Nothing to export",
  csvEmptyBody: "There are no records yet, so there is nothing to put in a CSV.",

  entriesSectionTitle: "Stored backups",
  emptyTitle: "No backups yet",
  emptyDescription: "Create one and it will be listed here.",
  loadingLabel: "Loading backups…",
  autoBadge: "Auto",

  entryMenuTitle: "Backup",
  entryRestoreLabel: "Restore",
  entryRestoreDescription: "Merge this backup into your data",
  entryDeleteLabel: "Delete",
  entryDeleteDescription: "Remove this backup",

  restoreConfirmTitle: "Restore this backup?",
  restoreConfirmBody:
    "Restoring merges the backup into your current data. Nothing is deleted or replaced, and anything already present is skipped.",
  restoreConfirmLabel: "Restore",
  restoreDoneTitle: "Backup restored",

  deleteConfirmTitle: "Delete this backup?",
  deleteConfirmBody: "The backup is removed from the app. Your data is untouched.",
  deleteConfirmLabel: "Delete",
  deleteDoneTitle: "Backup deleted",

  deleteAllLabel: "Delete all backups",
  deleteAllConfirmTitle: "Delete all backups?",
  deleteAllConfirmBody:
    "Every stored backup is removed. Your records and categories are untouched.",

  createDoneTitle: "Backup created",
  createDoneBody: "The backup is stored inside the app and listed below.",

  failureTitle: "Something went wrong",

  cancelLabel: "Cancel",
  okLabel: "OK",
} as const;

/** The three retention windows the reference offers, in its order. */
export const retentionOptions: readonly OptionSheetItem<BackupRetention>[] = [
  { value: "never", label: "Never delete", description: "Keep every backup" },
  { value: "weekly", label: "Weekly", description: "Remove backups older than a week" },
  { value: "monthly", label: "Monthly", description: "Remove backups older than a month" },
];
