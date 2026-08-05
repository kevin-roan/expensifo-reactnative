/**
 * CSV reading and column mapping. Pure logic only — the persistence side of an
 * import (saved mappings, the writes themselves) lives in
 * `src/db/repositories/csvImport.ts`, so a screen that only needs to parse a
 * paste never pulls the database in.
 */

export {
  detectDelimiter,
  parseCsv,
  parseDateValue,
  parseMoney,
  type CsvParseResult,
  type CsvRow,
} from "./parse";

export {
  autoMap,
  buildPreview,
  CSV_FIELD_LABELS,
  CSV_REQUIRED_FIELDS,
  CSV_TARGET_FIELDS,
  emptyMapping,
  hasRequiredMapping,
  mapRow,
  mapRows,
  normaliseMapping,
  setMappedColumn,
  splitTags,
  UNCATEGORIZED,
  type CsvDateRange,
  type CsvDraftRecord,
  type CsvMapping,
  type CsvPreview,
  type CsvTargetField,
} from "./mapping";
