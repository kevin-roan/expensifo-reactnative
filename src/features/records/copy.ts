/**
 * Fixed copy for the home tab.
 *
 * Kept beside the feature rather than in a shared bundle: the strings belong to
 * these screens and nothing else reads them.
 */
export const recordsCopy = {
  /** The overflow menu — the reference offers exactly one item here. */
  menuTitle: "Records",
  exportCsv: "Export CSV",
  exportCsvDescription: "Share the records this period is showing",

  csvShareDialogTitle: "Share records",
  csvEmptyTitle: "Nothing to export",
  csvEmptyBody:
    "No records match what is on screen, so there is nothing to put in a CSV.",
  csvFailedTitle: "The records could not be exported",
  csvFailedBody: "The file could not be shared.",
} as const;
