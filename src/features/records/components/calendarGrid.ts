/**
 * Calendar arithmetic for the period pickers. Pure, and built from calendar
 * fields only — never millisecond addition — so a DST boundary cannot shift a
 * day into its neighbour.
 */

/** ISO weekday of a JS date: 1 = Monday … 7 = Sunday. */
const isoWeekday = (date: Date): number => date.getDay() || 7;

/**
 * The cells of a month grid: leading blanks so the 1st lands under its
 * weekday, then one entry per day. Never crosses into a neighbouring month.
 */
export function monthGrid(month: Date, firstDayOfWeek: number): (Date | null)[] {
  const year = month.getFullYear();
  const index = month.getMonth();
  const blanks = (isoWeekday(new Date(year, index, 1)) - firstDayOfWeek + 7) % 7;
  const days = new Date(year, index + 1, 0).getDate();

  const cells: (Date | null)[] = Array.from({ length: blanks }, () => null);
  for (let day = 1; day <= days; day += 1) cells.push(new Date(year, index, day));
  return cells;
}

/** Weekday initials starting on `firstDayOfWeek`, in the given locale. */
export function weekdayInitials(firstDayOfWeek: number, locale?: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  // 2024-01-01 was a Monday, so ISO weekday n is the 1st + (n - 1) days.
  return Array.from({ length: 7 }, (_, offset) => {
    const iso = ((firstDayOfWeek - 1 + offset) % 7) + 1;
    return formatter.format(new Date(2024, 0, iso));
  });
}

/** The twelve short month names of the given locale, January first. */
export function monthNames(locale?: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { month: "short" });
  return Array.from({ length: 12 }, (_, index) => formatter.format(new Date(2024, index, 1)));
}

/** The twelve-year page `year` sits on, so paging never lands mid-decade. */
export function yearPage(year: number): number[] {
  const first = year - ((year % 12) + 12) % 12;
  return Array.from({ length: 12 }, (_, index) => first + index);
}

/** True when `day` falls inside the inclusive range, either end optional. */
export function isWithinDays(day: Date, from: Date | null, to: Date | null): boolean {
  if (!from || !to) return false;
  const value = day.getTime();
  return value >= from.getTime() && value <= to.getTime();
}
