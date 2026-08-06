import { useCallback, useMemo, useState } from "react";

import {
  CSV_FIELD_LABELS,
  mapRow,
  type CsvDraftRecord,
  type CsvMapping,
} from "@/lib/csv/mapping";
import type { CsvRow } from "@/lib/csv/parse";
import { formatAmount, formatDateTime } from "@/lib/format";
import { useFormatSettings } from "@/store/preferences";

/**
 * A label / value line in one of the two sample tables. `money` marks the one
 * line that holds an amount, so it can be set in the mono face while the rest
 * of the column — titles, dates, tags — stays in the interface face.
 */
export type SamplePair = { label: string; value: string; money?: boolean };

const PLACEHOLDER = "—";

export type CsvSampleState = {
  /** The raw cells of the row being previewed, in file order. */
  sourcePairs: SamplePair[];
  /** The record that row would become under the current mapping. */
  recordPairs: SamplePair[];
  hasSample: boolean;
  /** True once more than one row parses, so cycling shows something new. */
  canCycle: boolean;
  nextSample: () => void;
};

function draftPairs(
  draft: CsvDraftRecord,
  mapping: CsvMapping,
  amount: string,
  dateTime: string,
): SamplePair[] {
  // An unmapped field shows a dash; a mapped one shows its value, even empty.
  const mapped = (column: string | null, value: string | null): string =>
    column === null ? PLACEHOLDER : (value ?? "");

  return [
    { label: CSV_FIELD_LABELS.title, value: mapped(mapping.title, draft.title) },
    { label: CSV_FIELD_LABELS.value, value: amount, money: true },
    { label: CSV_FIELD_LABELS.datetime, value: dateTime },
    { label: CSV_FIELD_LABELS.category, value: draft.categoryName },
    {
      label: CSV_FIELD_LABELS.description,
      value: mapped(mapping.description, draft.description),
    },
    { label: CSV_FIELD_LABELS.tags, value: mapped(mapping.tags, draft.tags.join(", ")) },
    { label: CSV_FIELD_LABELS.wallet, value: mapped(mapping.wallet, draft.walletName) },
  ];
}

/**
 * Picks one row that maps cleanly and describes it twice — as it arrived and
 * as it would be stored — so a wrong column is visible before the import runs.
 */
export function useCsvSample(
  rows: readonly CsvRow[],
  mapping: CsvMapping,
  timeZone: string,
): CsvSampleState {
  const settings = useFormatSettings();
  const [cursor, setCursor] = useState(0);

  const parsable = useMemo(() => {
    const indices: number[] = [];
    for (let index = 0; index < rows.length; index += 1) {
      if (mapRow(rows[index], mapping, timeZone) !== null) indices.push(index);
    }
    return indices;
  }, [mapping, rows, timeZone]);

  const row = useMemo(() => {
    if (parsable.length > 0) return rows[parsable[cursor % parsable.length]];
    return rows.length > 0 ? rows[0] : null;
  }, [cursor, parsable, rows]);

  const sourcePairs = useMemo(
    () =>
      row === null
        ? []
        : Object.keys(row).map((header) => ({
            label: header,
            value: row[header] === "" ? PLACEHOLDER : row[header],
          })),
    [row],
  );

  const recordPairs = useMemo(() => {
    if (row === null) return [];
    const draft = mapRow(row, mapping, timeZone);
    if (draft === null) return [];
    return draftPairs(
      draft,
      mapping,
      formatAmount(draft.value, settings),
      formatDateTime(draft.utcDate, settings),
    );
  }, [mapping, row, settings, timeZone]);

  const nextSample = useCallback(() => setCursor((current) => current + 1), []);

  return {
    sourcePairs,
    recordPairs,
    hasSample: row !== null,
    canCycle: parsable.length > 1,
    nextSample,
  };
}
