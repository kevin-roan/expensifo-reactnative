import { useMemo } from "react";

import type { Record as DomainRecord } from "@/db/repositories/records";
import {
  endOfDay,
  endOfMonth,
  endOfYear,
  monthCycle,
  startOfMonth,
  startOfYear,
  type DateInterval,
} from "@/lib/format";
import { usePreference } from "@/store/preferences";

import { useRecordsData } from "./useRecordsData";

/**
 * `overviewWidgetInterval`: 0 summarises whatever the list is showing, 1–3 pin
 * the summary box to a fixed period regardless of the period the list is on.
 */
const DISPLAYED_RECORDS = 0;

/** The first record can predate any interval we would guess; start from the epoch. */
const EPOCH = new Date(1970, 0, 1);

function overviewInterval(mode: number, monthStartDay: number): DateInterval {
  const now = new Date();
  if (mode === 2) return { from: startOfYear(now), to: endOfYear(now) };
  if (mode === 3) return { from: EPOCH, to: endOfDay(now) };
  return monthStartDay === 1
    ? { from: startOfMonth(now), to: endOfMonth(now) }
    : monthCycle(now, monthStartDay);
}

/**
 * The records the summary box sums, when the preference pins it to a fixed
 * period. Returns null while it should follow the visible list instead — the
 * caller then falls back to the filtered records.
 *
 * The fixed sets are deliberately unfiltered: the reference's overview widget
 * answers "how is this month going", not "how do the current filters total".
 */
export function useOverviewRecords(
  profileId: number | null,
  showFuture: boolean,
): DomainRecord[] | null {
  const mode = usePreference("overviewWidgetInterval");
  const monthStartDay = usePreference("homepageMonthStartDay");
  const pinned = mode !== DISPLAYED_RECORDS;

  const interval = useMemo(
    () => overviewInterval(mode, monthStartDay),
    // The day only turns once; recomputing per render would thrash the query.
    [mode, monthStartDay],
  );

  const { data } = useRecordsData(pinned ? profileId : null, interval, showFuture);

  return pinned ? data.records : null;
}
