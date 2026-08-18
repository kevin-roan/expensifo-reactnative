import { getRecordsInInterval, type Record as DomainRecord } from "@/db/repositories/records";
import { materialisePatterns } from "@/db/repositories/recurring";
import { useDbQuery } from "@/hooks/useDbQuery";
import type { DateInterval } from "@/lib/format";
import { isWithinLocalInterval } from "@/lib/recordFilters";

export type RecordsData = {
  records: DomainRecord[];
};

const EMPTY: RecordsData = { records: [] };

/**
 * Everything the screen reads from the database for one interval.
 *
 * The recurring patterns are materialised first: occurrences that have already
 * come due become real rows, and the ones still ahead come back as in-memory
 * projections which are merged in only when `showFutureRecords` is on. They are
 * re-filtered against the interval in each record's OWN zone, so a record
 * entered abroad does not bleed into a neighbouring period.
 */
async function load(interval: DateInterval, showFuture: boolean): Promise<RecordsData> {
  const projected = showFuture ? await materialisePatterns(interval.to) : [];
  const stored = await getRecordsInInterval(interval.from, interval.to);

  const future = projected.filter((record) =>
    isWithinLocalInterval(record, interval.from, interval.to),
  );

  return { records: [...stored, ...future] };
}

export type RecordsDataState = {
  data: RecordsData;
  loading: boolean;
  /** Set when the period could not be read; the list says so and offers a retry. */
  error: Error | null;
  retry: () => void;
};

/** Reactive read of the interval's records; refreshes after any write. */
export function useRecordsData(
  interval: DateInterval,
  showFuture: boolean,
  /** False keeps the query idle — the overview widget only reads when pinned. */
  enabled = true,
): RecordsDataState {
  const { data, loading, error, refetch } = useDbQuery(
    () => (enabled ? load(interval, showFuture) : Promise.resolve(EMPTY)),
    ["records", "recurring"],
    [interval.from.getTime(), interval.to.getTime(), showFuture, enabled],
  );

  return {
    data: data ?? EMPTY,
    loading: loading && data === undefined,
    error: data === undefined ? error : null,
    retry: refetch,
  };
}
