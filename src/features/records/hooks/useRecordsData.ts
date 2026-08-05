import { getRates } from "@/db/repositories/currencies";
import { getRecordsInInterval, type Record as DomainRecord } from "@/db/repositories/records";
import { materialisePatterns } from "@/db/repositories/recurring";
import { getAllWallets, getWalletCurrencyMap, type Wallet } from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import type { DateInterval } from "@/lib/format";
import { isWithinLocalInterval } from "@/lib/recordFilters";

export type RecordsData = {
  records: DomainRecord[];
  wallets: Wallet[];
  currencyByWallet: Record<number, string | null>;
  ratesByCode: Record<string, number>;
};

const EMPTY: RecordsData = {
  records: [],
  wallets: [],
  currencyByWallet: {},
  ratesByCode: {},
};

/**
 * Everything the screen reads from the database for one interval.
 *
 * The recurring patterns are materialised first: occurrences that have already
 * come due become real rows, and the ones still ahead come back as in-memory
 * projections which are merged in only when `showFutureRecords` is on. They are
 * re-filtered against the interval in each record's OWN zone, so a record
 * entered abroad does not bleed into a neighbouring period.
 */
async function load(
  profileId: number,
  interval: DateInterval,
  showFuture: boolean,
): Promise<RecordsData> {
  const projected = showFuture ? await materialisePatterns(profileId, interval.to) : [];
  const [stored, wallets, currencyByWallet, ratesByCode] = await Promise.all([
    getRecordsInInterval(interval.from, interval.to, profileId),
    getAllWallets(profileId),
    getWalletCurrencyMap(profileId),
    getRates(),
  ]);

  const future = projected.filter((record) =>
    isWithinLocalInterval(record, interval.from, interval.to),
  );

  return { records: [...stored, ...future], wallets, currencyByWallet, ratesByCode };
}

export type RecordsDataState = {
  data: RecordsData;
  loading: boolean;
};

/** Reactive read of the interval's records; refreshes after any write. */
export function useRecordsData(
  profileId: number | null,
  interval: DateInterval,
  showFuture: boolean,
): RecordsDataState {
  const { data, loading } = useDbQuery(
    () =>
      profileId === null
        ? Promise.resolve(EMPTY)
        : load(profileId, interval, showFuture),
    ["records", "wallets", "currencies", "recurring"],
    [profileId, interval.from.getTime(), interval.to.getTime(), showFuture],
  );

  return { data: data ?? EMPTY, loading: loading && data === undefined };
}
