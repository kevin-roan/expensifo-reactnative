/**
 * Integer enum values that are persisted in the database. They are
 * append-only: an existing member must never change its number.
 */

export const CategoryTypeValue = {
  expense: 0,
  income: 1,
} as const;

export type CategoryKind = keyof typeof CategoryTypeValue;
export type CategoryTypeCode = (typeof CategoryTypeValue)[CategoryKind];

export const categoryKindFromCode = (code: number | null | undefined): CategoryKind =>
  code === CategoryTypeValue.income ? "income" : "expense";

export const RecurrentPeriodValue = {
  everyDay: 0,
  everyWeek: 1,
  everyMonth: 2,
  everyTwoWeeks: 3,
  everyThreeMonths: 4,
  everyFourMonths: 5,
  everyYear: 6,
  everyFourWeeks: 7,
  custom: 8,
} as const;

export type RecurrentPeriod = keyof typeof RecurrentPeriodValue;
export type RecurrentPeriodCode = (typeof RecurrentPeriodValue)[RecurrentPeriod];

const recurrentPeriodByCode = Object.fromEntries(
  Object.entries(RecurrentPeriodValue).map(([name, code]) => [code, name]),
) as Record<number, RecurrentPeriod>;

export const recurrentPeriodFromCode = (
  code: number | null | undefined,
): RecurrentPeriod | null =>
  code === null || code === undefined ? null : (recurrentPeriodByCode[code] ?? null);

export const CustomIntervalUnitValue = {
  day: 0,
  week: 1,
  month: 2,
  year: 3,
} as const;

export type CustomIntervalUnit = keyof typeof CustomIntervalUnitValue;

const customIntervalUnitByCode = Object.fromEntries(
  Object.entries(CustomIntervalUnitValue).map(([name, code]) => [code, name]),
) as Record<number, CustomIntervalUnit>;

export const customIntervalUnitFromCode = (
  code: number | null | undefined,
): CustomIntervalUnit | null =>
  code === null || code === undefined ? null : (customIntervalUnitByCode[code] ?? null);
