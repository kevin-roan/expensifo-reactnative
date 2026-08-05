/**
 * The formatting layer: pure value → string (and text → value) helpers.
 *
 * Feature hooks import from here to build the pre-formatted view models the
 * components consume. Repositories never do — they return domain values.
 */

export type {
  AmountFormatOptions,
  CurrencySymbolPosition,
  CurrencySymbolSpacing,
  DateFormatPreference,
  FirstDayOfWeekPreference,
  FormatSettings,
  SignedAmountOptions,
} from "./money";
export {
  currencySymbolFor,
  DEFAULT_FORMAT_SETTINGS,
  formatAmount,
  formatCurrency,
  formatSignedAmount,
  insertCurrencySymbol,
  resolveDecimalDigits,
} from "./money";

export type {
  DateFormatOptions,
  DateInterval,
  DayHeaderParts,
  RelativeDayLabels,
} from "./date";
export {
  addDays,
  addMonths,
  endOfDay,
  endOfMonth,
  endOfWeek,
  endOfYear,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatDayHeader,
  formatMonthYear,
  formatRelativeDay,
  formatTime,
  isSameDay,
  lastDayOfMonth,
  monthCycle,
  resolveFirstDayOfWeek,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "./date";

export type { PercentOptions } from "./number";
export { clampRatio, formatPercent, roundTo } from "./number";

export type { AmountInputOptions } from "./amountInput";
export {
  applyAutoDecimalShift,
  applyGroupSeparators,
  evaluateExpression,
  parseAmount,
  sanitizeAmountInput,
} from "./amountInput";
