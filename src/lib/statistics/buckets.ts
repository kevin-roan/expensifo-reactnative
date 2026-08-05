/**
 * Time bucketing for the statistics screens.
 *
 * Ported from the reference app's `statistics-utils.dart`. Two deliberate
 * quirks are preserved because every downstream number depends on them:
 *
 * 1. A "week" is NOT an ISO week. It is a day-of-month bin: 1–7, 8–14, 15–21,
 *    22–28 and 29–end-of-month. Bins therefore never straddle a month, and the
 *    last bin of a month is 1–3 days long.
 * 2. The chart window is deliberately WIDER than the selected period (see
 *    `chartRange`), so a month view shows the whole year around it.
 *
 * All arithmetic is calendar-field construction (`new Date(y, m, d + n)`),
 * never millisecond addition, so a DST transition cannot shift a boundary.
 * Everything here is pure and works in the LOCAL zone of the dates handed in.
 */

export type AggregationMethod = "day" | "week" | "month" | "year";

/** How a bucket label is rendered on a chart axis for a given method. */
export type TickFormat = "dayOfMonth" | "weekRange" | "monthNumber" | "year";

export type ChartRange = {
  method: AggregationMethod;
  /** Inclusive first instant of the chart window. */
  start: Date;
  /** Inclusive last instant of the chart window. */
  end: Date;
  tickFormat: TickFormat;
};

const MS_PER_DAY = 86_400_000;

/** Whole calendar days between two instants, ignoring DST (mirrors Dart's `inDays`). */
export function diffInDays(from: Date, to: Date): number {
  const dayDelta =
    (Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) -
      Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) /
    MS_PER_DAY;
  const secondsFrom =
    from.getHours() * 3600 + from.getMinutes() * 60 + from.getSeconds();
  const secondsTo = to.getHours() * 3600 + to.getMinutes() * 60 + to.getSeconds();
  return secondsTo < secondsFrom ? dayDelta - 1 : dayDelta;
}

/** Number of days covered by `[from, to]`, inclusive. `0` when inverted. */
export function countDays(from: Date, to: Date): number {
  if (from.getTime() > to.getTime()) return 0;
  return diffInDays(from, to) + 1;
}

/**
 * The bucket size the reference picks for an interval: up to a week of days,
 * up to five weeks of week-bins, then years when the interval crosses a
 * calendar-year boundary, otherwise months.
 */
export function aggregationMethodForRange(from: Date, to: Date): AggregationMethod {
  const days = diffInDays(from, to);
  if (days <= 7) return "day";
  if (days <= 35) return "week";
  if (from.getFullYear() !== to.getFullYear()) return "year";
  return "month";
}

/** First day of the day-of-month week bin containing `day`. */
function weekBinStartDay(day: number): number {
  if (day <= 7) return 1;
  if (day <= 14) return 8;
  if (day <= 21) return 15;
  if (day <= 28) return 22;
  return 29;
}

/** Last day of the week bin starting on `startDay` within `(year, month)`. */
function weekBinEndDay(year: number, month: number, startDay: number): number {
  switch (startDay) {
    case 1:
      return 7;
    case 8:
      return 14;
    case 15:
      return 21;
    case 22:
      return 28;
    default:
      // The trailing 29+ bin runs to the end of the month.
      return new Date(year, month + 1, 0).getDate();
  }
}

/** Start of the bucket containing `date`, at local midnight. */
export function truncateToBucket(date: Date, method: AggregationMethod): Date {
  const year = date.getFullYear();
  const month = date.getMonth();
  switch (method) {
    case "day":
      return new Date(year, month, date.getDate());
    case "week":
      return new Date(year, month, weekBinStartDay(date.getDate()));
    case "month":
      return new Date(year, month, 1);
    case "year":
      return new Date(year, 0, 1);
  }
}

/** Last instant (23:59:59 local) of the bucket that starts at `start`. */
export function endOfBucket(start: Date, method: AggregationMethod): Date {
  const year = start.getFullYear();
  const month = start.getMonth();
  switch (method) {
    case "day":
      return new Date(year, month, start.getDate(), 23, 59, 59);
    case "week":
      return new Date(
        year,
        month,
        weekBinEndDay(year, month, start.getDate()),
        23,
        59,
        59,
      );
    case "month":
      return new Date(year, month + 1, 0, 23, 59, 59);
    case "year":
      return new Date(year, 11, 31, 23, 59, 59);
  }
}

/** Start of the bucket that follows the one starting at `start`. */
export function nextBucketStart(start: Date, method: AggregationMethod): Date {
  const year = start.getFullYear();
  const month = start.getMonth();
  switch (method) {
    case "day":
      return new Date(year, month, start.getDate() + 1);
    case "week": {
      const day = start.getDate();
      return day >= 29
        ? new Date(year, month + 1, 1)
        : new Date(year, month, day + 7);
    }
    case "month":
      return new Date(year, month + 1, 1);
    case "year":
      return new Date(year + 1, 0, 1);
  }
}

/**
 * Stable label/lookup key for the bucket containing `date`.
 * Week bins read as "1-7"; days carry their month only on the 1st, so a range
 * spanning a month boundary reads "30 31 4/1 2 3".
 */
export function bucketKey(date: Date, method: AggregationMethod): string {
  const start = truncateToBucket(date, method);
  switch (method) {
    case "day":
      return start.getDate() === 1
        ? `${start.getMonth() + 1}/${start.getDate()}`
        : `${start.getDate()}`;
    case "week":
      return `${start.getDate()}-${weekBinEndDay(
        start.getFullYear(),
        start.getMonth(),
        start.getDate(),
      )}`;
    case "month":
      return `${start.getMonth() + 1}`;
    case "year":
      return `${start.getFullYear()}`;
  }
}

/**
 * Every bucket start in `[from, to]`, with the end CAPPED at `now` so periods
 * that reach into the future do not contribute empty buckets to averages.
 */
export function bucketStarts(
  from: Date,
  to: Date,
  method: AggregationMethod,
  now: Date = new Date(),
): Date[] {
  const cappedTo = to.getTime() > now.getTime() ? now : to;
  const start = truncateToBucket(from, method);
  const end = truncateToBucket(cappedTo, method);
  if (start.getTime() > end.getTime()) return [];

  const starts: Date[] = [];
  let current = start;
  while (current.getTime() <= end.getTime()) {
    starts.push(current);
    current = nextBucketStart(current, method);
  }
  return starts;
}

/** How many buckets `[from, to]` spans, capped at `now`. */
export function countBuckets(
  from: Date,
  to: Date,
  method: AggregationMethod,
  now: Date = new Date(),
): number {
  return bucketStarts(from, to, method, now).length;
}

/**
 * The chart window, which is intentionally wider than the selected period:
 * a week view charts the whole containing month, a month or year view charts
 * whole calendar years. Only the day view charts exactly the period.
 */
export function chartRange(
  method: AggregationMethod,
  from: Date,
  to: Date,
): ChartRange {
  switch (method) {
    case "day":
      return {
        method,
        start: new Date(from.getFullYear(), from.getMonth(), from.getDate()),
        end: new Date(to.getFullYear(), to.getMonth(), to.getDate()),
        tickFormat: "dayOfMonth",
      };
    case "week":
      return {
        method,
        start: new Date(from.getFullYear(), from.getMonth(), 1),
        end: new Date(from.getFullYear(), from.getMonth() + 1, 0, 23, 59, 59),
        tickFormat: "weekRange",
      };
    case "month":
      return {
        method,
        start: new Date(from.getFullYear(), 0, 1),
        end: new Date(to.getFullYear(), 11, 31, 23, 59, 59),
        tickFormat: "monthNumber",
      };
    case "year":
      return {
        method,
        start: new Date(from.getFullYear(), 0, 1),
        end: new Date(to.getFullYear(), 11, 31, 23, 59, 59),
        tickFormat: "year",
      };
  }
}

/** Every bucket start inside a chart window (no `now` capping — charts show the full window). */
export function chartBucketStarts(range: ChartRange): Date[] {
  const starts: Date[] = [];
  let current = truncateToBucket(range.start, range.method);
  while (current.getTime() <= range.end.getTime()) {
    starts.push(current);
    current = nextBucketStart(current, range.method);
  }
  return starts;
}

/**
 * Axis tick labels. Day ranges are thinned to roughly a dozen ticks and always
 * end on the final day; the other methods label every bucket.
 */
export function chartTicks(range: ChartRange): string[] {
  if (range.method !== "day") {
    return chartBucketStarts(range).map((start) => bucketKey(start, range.method));
  }

  const days = diffInDays(range.start, range.end) + 1;
  const jump = Math.max(1, Math.ceil(days / 12));
  const ticks: string[] = [];
  let current = truncateToBucket(range.start, "day");
  while (current.getTime() <= range.end.getTime()) {
    ticks.push(bucketKey(current, "day"));
    current = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate() + jump,
    );
  }
  const endLabel = bucketKey(range.end, "day");
  if (ticks[ticks.length - 1] !== endLabel) ticks.push(endLabel);
  return ticks;
}
