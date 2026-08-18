import type { RestoreSummary } from "@/db/repositories/backup";

/**
 * The contract the backup screen's actions share, kept in its own module so
 * `useBackupActions` and `useBackupFiles` can both depend on it without
 * depending on each other.
 */

/** The OK-only result sheet's content. */
export type BackupResult = { title: string; body: string };

/**
 * How every action is run: it takes the busy flag and reports through the one
 * result sheet. `null` means "say nothing" — a user who dismissed a picker or
 * a share sheet did not fail at anything, and a dialog telling them so would
 * be the only thing that went wrong.
 */
export type BackupRunner = (
  operation: () => Promise<BackupResult | null>,
) => Promise<void>;

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

/** Joins the non-empty buckets: "12 records and 3 categories". */
function joinParts(parts: string[]): string {
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/**
 * Turns the restore counts into the sentence the result sheet shows. Restoring
 * a stored row and restoring a picked file report through this same sentence,
 * because they did the same thing.
 */
export function describeRestore(summary: RestoreSummary): string {
  const parts = [
    summary.recordsAdded > 0 ? plural(summary.recordsAdded, "record", "records") : null,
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
