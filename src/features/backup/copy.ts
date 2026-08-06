import type { OptionSheetItem } from "@/components/ui";
import type { BackupRetention } from "@/db/repositories/backup";

/**
 * Every string the backup screen renders. Deliberately neutral: a backup is a
 * row in the app's own database, so the copy never mentions files, sharing,
 * folders or encryption — none of which exist here.
 */
export const backupCopy = {
  screenTitle: "Backup",

  heroTitle: "Create a backup",
  heroCaption:
    "A backup holds everything: records, wallets, categories, tags, recurring patterns, currencies, profiles and every setting. It is stored inside the app, alongside your data, and nothing leaves this device.",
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
    "Every stored backup is removed. Your records, wallets and categories are untouched.",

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
