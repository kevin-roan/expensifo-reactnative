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
  // The trailing row is padded too: the grid is drawn as rows of seven equal
  // flexed cells, so a short last week would otherwise stretch its days apart.
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** The grid as calendar weeks — seven cells each, always. */
export function monthWeeks(month: Date, firstDayOfWeek: number): (Date | null)[][] {
  const cells = monthGrid(month, firstDayOfWeek);
  const weeks: (Date | null)[][] = [];
  for (let start = 0; start < cells.length; start += 7) {
    weeks.push(cells.slice(start, start + 7));
  }
  return weeks;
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
