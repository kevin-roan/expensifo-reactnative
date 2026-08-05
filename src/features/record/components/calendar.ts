/** Calendar arithmetic for the date sheet. Pure, and calendar-field based. */

/** ISO weekday of a JS date: 1 = Monday … 7 = Sunday. */
const isoWeekday = (date: Date): number => date.getDay() || 7;

/**
 * The cells of a month grid: leading blanks so the 1st lands under its weekday,
 * then one entry per day. Never crosses into a neighbouring month.
 */
export function monthGrid(month: Date, firstDayOfWeek: number): (Date | null)[] {
  const year = month.getFullYear();
  const index = month.getMonth();
  const first = new Date(year, index, 1);
  const blanks = (isoWeekday(first) - firstDayOfWeek + 7) % 7;
  const days = new Date(year, index + 1, 0).getDate();

  const cells: (Date | null)[] = Array.from({ length: blanks }, () => null);
  for (let day = 1; day <= days; day += 1) cells.push(new Date(year, index, day));
  return cells;
}

/** Weekday initials starting on `firstDayOfWeek`, in the device's locale. */
export function weekdayInitials(firstDayOfWeek: number): string[] {
  const formatter = new Intl.DateTimeFormat(undefined, { weekday: "narrow" });
  // 2024-01-01 was a Monday, so ISO weekday n is the 1st + (n - 1) days.
  return Array.from({ length: 7 }, (_, offset) => {
    const iso = ((firstDayOfWeek - 1 + offset) % 7) + 1;
    return formatter.format(new Date(2024, 0, iso));
  });
}

/** The same wall-clock day, keeping the time of day of `base`. */
export function withDayOf(base: Date, day: Date): Date {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    base.getHours(),
    base.getMinutes(),
  );
}
