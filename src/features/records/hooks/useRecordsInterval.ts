import { useCallback, useMemo, useState } from "react";

import { getFirstRecordDate } from "@/db/repositories/records";
import { useDbQuery } from "@/hooks/useDbQuery";
import {
  addDays,
  endOfDay,
  endOfMonth,
  endOfWeek,
  endOfYear,
  formatDateRange,
  monthCycle,
  startOfMonth,
  startOfWeek,
  startOfYear,
  type DateInterval,
  type FirstDayOfWeekPreference,
} from "@/lib/format";
import { useFormatSettings, usePreference } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

/** The four periods the `homepageTimeInterval` preference selects between. */
export type IntervalMode = "month" | "year" | "all" | "week";

const MODES: readonly IntervalMode[] = ["month", "year", "all", "week"];

export type RecordsInterval = {
  interval: DateInterval;
  mode: IntervalMode;
  headerLabel: string;
  /** False for the "all records" view, which has nothing to shift through. */
  canShift: boolean;
  /** True once the user has picked a period by hand. */
  isCustom: boolean;
  shift: (steps: number) => void;
  setCustom: (interval: DateInterval) => void;
  reset: () => void;
};

/** The default interval for a mode, anchored on `reference`. */
function intervalFor(
  mode: IntervalMode,
  reference: Date,
  monthStartDay: number,
  firstDayOfWeek: FirstDayOfWeekPreference,
  firstRecord: Date | null,
): DateInterval {
  switch (mode) {
    case "year":
      return { from: startOfYear(reference), to: endOfYear(reference) };
    case "week":
      return {
        from: startOfWeek(reference, firstDayOfWeek),
        to: endOfWeek(reference, firstDayOfWeek),
      };
    case "all":
      return { from: firstRecord ?? startOfYear(reference), to: endOfDay(reference) };
    default:
      return monthStartDay === 1
        ? { from: startOfMonth(reference), to: endOfMonth(reference) }
        : monthCycle(reference, monthStartDay);
  }
}

/** The anchor date `steps` periods away from `from`, by calendar fields only. */
function shiftedReference(
  mode: IntervalMode,
  from: Date,
  steps: number,
  monthStartDay: number,
): Date {
  if (mode === "year") return new Date(from.getFullYear() + steps, 0, 1);
  if (mode === "week") return addDays(from, 7 * steps);
  return new Date(from.getFullYear(), from.getMonth() + steps, monthStartDay);
}

/**
 * The visible period: which interval the list covers, how it is labelled and
 * how the header arrows, the period dialog and a body swipe move it.
 *
 * The default comes from the `homepageTimeInterval` and month-start-day
 * preferences; once the user shifts or picks a period the custom interval wins
 * until "Reset to default dates" clears it.
 */
export function useRecordsInterval(): RecordsInterval {
  const settings = useFormatSettings();
  const profileId = useActiveProfileId();
  const modeIndex = usePreference("homepageTimeInterval");
  const monthStartDay = usePreference("homepageMonthStartDay");
  const [custom, setCustom] = useState<DateInterval | null>(null);

  const mode = MODES[modeIndex] ?? "month";
  const firstDayOfWeek = settings.firstDayOfWeek;

  const { data: firstRecord } = useDbQuery(
    () => (profileId === null ? Promise.resolve(null) : getFirstRecordDate(profileId)),
    ["records"],
    [profileId],
  );

  // Compared by instant, not identity: a refetch returning the same first
  // record must not rebuild the interval and thrash the query behind it.
  const firstRecordTime = firstRecord ? firstRecord.getTime() : null;

  const fallback = useMemo(
    () =>
      intervalFor(
        mode,
        // A new Date() per render would thrash the query; the day only turns once.
        new Date(),
        monthStartDay,
        firstDayOfWeek,
        firstRecordTime === null ? null : new Date(firstRecordTime),
      ),
    [mode, monthStartDay, firstDayOfWeek, firstRecordTime],
  );

  const interval = custom ?? fallback;

  const headerLabel = useMemo(() => {
    if (mode === "all" && custom === null) return "All records";
    const { from, to } = interval;
    const wholeYear =
      from.getMonth() === 0 &&
      from.getDate() === 1 &&
      to.getMonth() === 11 &&
      to.getDate() === 31 &&
      from.getFullYear() === to.getFullYear();
    if (wholeYear) return String(from.getFullYear());
    // `formatDateRange` already collapses a whole calendar month to "May 2026".
    return formatDateRange(from, to, settings);
  }, [interval, mode, custom, settings]);

  const shift = useCallback(
    (steps: number) => {
      if (mode === "all") return;
      setCustom((current) => {
        const base = current?.from ?? new Date();
        const reference = shiftedReference(mode, base, steps, monthStartDay);
        return intervalFor(mode, reference, monthStartDay, firstDayOfWeek, null);
      });
    },
    [mode, monthStartDay, firstDayOfWeek],
  );

  return {
    interval,
    mode,
    headerLabel,
    canShift: mode !== "all",
    isCustom: custom !== null,
    shift,
    setCustom: (next: DateInterval) => setCustom(next),
    reset: () => setCustom(null),
  };
}
