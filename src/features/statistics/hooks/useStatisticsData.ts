import { useMemo } from "react";

import { getMainCurrency, getRates } from "@/db/repositories/currencies";
import { getRecordsInInterval, type Record as DomainRecord } from "@/db/repositories/records";
import { getWalletCurrencyMap } from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import { buildRateTable, type RateTable } from "@/lib/currency";
import { excludeTransfers } from "@/lib/statistics";
import { useFormatSettings } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

import type { StatsContext } from "../viewModel";

const EMPTY_RECORDS: DomainRecord[] = [];
const EMPTY_RATES: RateTable = {};
const EMPTY_WALLETS: Record<number, string | null> = {};

export type StatisticsData = {
  /** Every record in the period, TRANSFERS ALREADY REMOVED. */
  records: DomainRecord[];
  context: StatsContext;
  loading: boolean;
};

/** Wallet currencies plus the rate table, shared by every statistics screen. */
function useCurrencyContext(): { context: StatsContext; loading: boolean } {
  const settings = useFormatSettings();
  const profileId = useActiveProfileId();

  const { data: currencyByWallet, loading: walletsLoading } = useDbQuery(
    () => (profileId === null ? Promise.resolve(EMPTY_WALLETS) : getWalletCurrencyMap(profileId)),
    ["wallets"],
    [profileId],
  );

  const { data: rateData, loading: ratesLoading } = useDbQuery(
    async () => {
      const [main, rates] = await Promise.all([getMainCurrency(), getRates()]);
      return buildRateTable(rates, main);
    },
    ["currencies", "preferences"],
    [],
  );

  const context = useMemo<StatsContext>(
    () => ({
      settings,
      rates: rateData ?? EMPTY_RATES,
      currencyByWallet: currencyByWallet ?? EMPTY_WALLETS,
    }),
    [settings, rateData, currencyByWallet],
  );

  return { context, loading: walletsLoading || ratesLoading };
}

/**
 * The records a statistics view works on.
 *
 * Transfers are dropped HERE, once, at the entry point — a transfer is a single
 * row moving money between wallets, so counting it as income or expense would
 * double it. Nothing below this hook has to remember.
 */
export function useStatisticsData(from: Date, to: Date): StatisticsData {
  const profileId = useActiveProfileId();
  const { context, loading: contextLoading } = useCurrencyContext();

  const { data, loading } = useDbQuery(
    () =>
      profileId === null
        ? Promise.resolve(EMPTY_RECORDS)
        : getRecordsInInterval(from, to, profileId),
    ["records", "categories", "wallets", "tags"],
    [profileId, from.getTime(), to.getTime()],
  );

  const records = useMemo(() => excludeTransfers(data ?? EMPTY_RECORDS), [data]);

  return { records, context, loading: loading || contextLoading };
}
