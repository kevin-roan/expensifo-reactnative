/**
 * CSV reading, column mapping and writing. Pure logic only — the persistence
 * side of an import (saved mappings, the writes themselves) lives in
 * `src/db/repositories/csvImport.ts` and the file side in `src/services`, so a
 * module that only needs to parse or render CSV pulls in neither.
 */

export {
  buildRecordsCsv,
  csvLine,
  CSV_EXPORT_COLUMNS,
  escapeCsvField,
  type CsvExportRecord,
} from "./serialize";

export { isoInZone } from "./zone";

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
  splitTags,
  UNCATEGORIZED,
  type CsvDateRange,
  type CsvDraftRecord,
  type CsvMapping,
  type CsvPreview,
  type CsvTargetField,
} from "./mapping";
