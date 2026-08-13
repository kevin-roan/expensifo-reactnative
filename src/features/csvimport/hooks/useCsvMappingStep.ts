import { useCallback, useMemo, useState } from "react";
import { router } from "expo-router";

import {
  CSV_FIELD_LABELS,
  CSV_REQUIRED_FIELDS,
  CSV_TARGET_FIELDS,
  hasRequiredMapping,
  type CsvMapping,
  type CsvTargetField,
} from "@/lib/csv/mapping";
import { deviceTimezone } from "@/lib/recordFilters";

import { useCsvSample, type CsvSampleState } from "./useCsvSample";
import { useSavedMappings, type SavedMappingsState } from "./useSavedMappings";
import { useCsvWizardStore } from "./wizardStore";

/** One row of the mapping list. */
export type MappingFieldEntry = {
  field: CsvTargetField;
  label: string;
  column: string | null;
  required: boolean;
};

export type WhichSheet = "column" | "save" | "load" | null;

export type CsvMappingStepState = {
  headers: string[];
  entries: MappingFieldEntry[];
  mapping: CsvMapping;
  ready: boolean;
  /** True once Amount, Date/Time and Category all point at a column. */
  canContinue: boolean;
  sheet: WhichSheet;
  openSheet: (which: Exclude<WhichSheet, null>) => void;
  closeSheet: () => void;
  /** The field whose column picker is open. */
  editingField: CsvTargetField | null;
  editColumn: (field: CsvTargetField) => void;
  chooseColumn: (column: string | null) => void;
  /** First-row value of a column, so the picker shows what it holds. */
  columnSample: (header: string) => string;
  applySaved: (mapping: CsvMapping) => void;
  sample: CsvSampleState;
  savedMappings: SavedMappingsState;
  goToSummary: () => void;
};

/** Step three: the field-to-column mapping, its live sample and its presets. */
export function useCsvMappingStep(): CsvMappingStepState {
  const headers = useCsvWizardStore((state) => state.headers);
  const rows = useCsvWizardStore((state) => state.rows);
  const mapping = useCsvWizardStore((state) => state.mapping);
  const setMapping = useCsvWizardStore((state) => state.setMapping);

  const timeZone = useMemo(() => deviceTimezone(), []);
  const [sheet, setSheet] = useState<WhichSheet>(null);
  const [editingField, setEditingField] = useState<CsvTargetField | null>(null);

  const sample = useCsvSample(rows, mapping, timeZone);
  const savedMappings = useSavedMappings();

  const entries = useMemo(
    () =>
      CSV_TARGET_FIELDS.map((field) => ({
        field,
        label: CSV_FIELD_LABELS[field],
        column: mapping[field],
        required: CSV_REQUIRED_FIELDS.includes(field),
      })),
    [mapping],
  );

  const closeSheet = useCallback(() => {
    setSheet(null);
    setEditingField(null);
  }, []);

  const editColumn = useCallback((field: CsvTargetField) => {
    setEditingField(field);
    setSheet("column");
  }, []);

  const chooseColumn = useCallback(
    (column: string | null) => {
      // The same column may feed several fields — choosing it here must not
      // steal it from another field, exactly as the reference's dropdowns.
      if (editingField !== null) {
        setMapping({ ...mapping, [editingField]: column });
      }
      closeSheet();
    },
    [closeSheet, editingField, mapping, setMapping],
  );

  const columnSample = useCallback(
    (header: string) => {
      const value = rows.length > 0 ? rows[0][header] : undefined;
      return value === undefined || value === "" ? "—" : value;
    },
    [rows],
  );

  const applySaved = useCallback(
    (next: CsvMapping) => {
      setMapping(next);
      closeSheet();
    },
    [closeSheet, setMapping],
  );

  return {
    headers,
    entries,
    mapping,
    ready: rows.length > 0,
    canContinue: hasRequiredMapping(mapping),
    sheet,
    openSheet: setSheet,
    closeSheet,
    editingField,
    editColumn,
    chooseColumn,
    columnSample,
    applySaved,
    sample,
    savedMappings,
    // The reference replaces the mapping screen with the summary, so backing
    // out of the summary returns to the preview, not the mapping.
    goToSummary: () => router.replace("/settings/csv-import/summary"),
  };
}
