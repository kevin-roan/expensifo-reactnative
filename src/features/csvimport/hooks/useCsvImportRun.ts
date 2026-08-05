import { useCallback, useMemo, useRef, useState } from "react";

import { importRecords, type CsvImportResult } from "@/db/repositories/csvImport";
import { buildPreview, type CsvPreview } from "@/lib/csv/mapping";
import { formatDate } from "@/lib/format";
import { deviceTimezone } from "@/lib/recordFilters";
import { useFormatSettings } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

import { useCsvWizardStore } from "./wizardStore";

export type SummaryStat = { label: string; value: string };

export type CsvImportRunState = {
  preview: CsvPreview;
  stats: SummaryStat[];
  warnings: string[];
  ready: boolean;
  canImport: boolean;
  importing: boolean;
  /** 0 – 1, driven by the repository's own progress callback. */
  progress: number;
  result: CsvImportResult | null;
  error: string | null;
  runImport: () => Promise<void>;
};

/** Step four: what the import would do, and then doing it. */
export function useCsvImportRun(): CsvImportRunState {
  const rows = useCsvWizardStore((state) => state.rows);
  const mapping = useCsvWizardStore((state) => state.mapping);
  const profileId = useActiveProfileId();
  const settings = useFormatSettings();

  const timeZone = useMemo(() => deviceTimezone(), []);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<CsvImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);

  const preview = useMemo(
    () => buildPreview(rows, mapping, timeZone),
    [mapping, rows, timeZone],
  );

  const stats = useMemo<SummaryStat[]>(() => {
    const range = preview.dateRange;
    const entries: SummaryStat[] = [
      { label: "Records to import", value: String(preview.totalParsableRows) },
    ];
    // The reference hides this line entirely when nothing failed to parse.
    if (preview.unparseableRows > 0) {
      entries.push({ label: "Unparseable rows", value: String(preview.unparseableRows) });
    }
    entries.push(
      { label: "Unique categories", value: String(preview.uniqueCategories.length) },
      { label: "Unique tags", value: String(preview.uniqueTags.length) },
      { label: "Unique wallets", value: String(preview.uniqueWallets.length) },
      {
        label: "Date range",
        value:
          range === null
            ? "—"
            : `${formatDate(range.earliest, settings)} → ${formatDate(range.latest, settings)}`,
      },
    );
    return entries;
  }, [preview, settings]);

  const runImport = useCallback(async () => {
    if (running.current || profileId === null) return;
    running.current = true;
    setImporting(true);
    setError(null);
    setProgress(0);

    try {
      const outcome = await importRecords(rows, mapping, profileId, setProgress);
      setResult(outcome);
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      running.current = false;
      setImporting(false);
    }
  }, [mapping, profileId, rows]);

  return {
    preview,
    stats,
    warnings: preview.warnings,
    ready: rows.length > 0,
    canImport: preview.totalParsableRows > 0 && profileId !== null,
    importing,
    progress,
    result,
    error,
    runImport,
  };
}
