import { useCallback, useMemo, useState } from "react";
import { router } from "expo-router";

import {
  getMainCurrency,
  getRates,
  getWalletCurrenciesInUse,
  updateCurrencyRate,
} from "@/db/repositories/currencies";
import { getAllWallets } from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import { currencySymbol } from "@/lib/currencyCatalog";
import { useFormatSettings } from "@/store/preferences";
import { useSessionStore } from "@/store/session";
import { parseRate, toRateInput } from "../utils/rateText";

/** One editable rate: the currency, who uses it, and the typed value. */
export type ConversionRateItem = {
  code: string;
  symbol: string;
  usedByLabel: string;
};

/**
 * The conversion-rates page: every currency the profile's active wallets use,
 * priced against the main one. Each keystroke writes — a value that will not
 * parse, or is not positive, removes the rate rather than storing a guess.
 */
export function useConversionRatesScreen() {
  const settings = useFormatSettings();
  const profileId = useSessionStore((state) => state.activeProfileId);

  const query = useDbQuery(
    async () => {
      const [main, rates, codes, wallets] = await Promise.all([
        getMainCurrency(),
        getRates(),
        getWalletCurrenciesInUse(profileId),
        profileId === null ? Promise.resolve([]) : getAllWallets(profileId),
      ]);
      return { main, rates, codes, wallets };
    },
    ["currencies", "wallets"],
    [profileId],
  );

  const main = query.data?.main ?? null;

  const items = useMemo<ConversionRateItem[]>(() => {
    const codes = (query.data?.codes ?? []).filter((code) => code !== main);
    const wallets = query.data?.wallets ?? [];
    return codes.map((code) => {
      const names = wallets
        .filter((wallet) => wallet.currency === code && wallet.name.length > 0)
        .map((wallet) => wallet.name);
      return {
        code,
        symbol: currencySymbol(code),
        usedByLabel: names.length > 0 ? `Used by: ${names.join(", ")}` : "",
      };
    });
  }, [main, query.data]);

  // Typed text is held locally: each keystroke saves, and every save
  // invalidates the query, so re-reading an edited field from the DB would
  // fight the keyboard. Only currencies with no draft take their stored value.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const rates = query.data?.rates;

  const changeRate = useCallback(
    (code: string, text: string) => {
      setDrafts((current) => ({ ...current, [code]: text }));
      const rate = parseRate(text, settings);
      void updateCurrencyRate(code, rate ?? 0);
    },
    [settings],
  );

  return {
    loading: query.loading,
    mainCode: main,
    mainSymbol: main ? currencySymbol(main) : "",
    items,
    rateText: (code: string) => drafts[code] ?? toRateInput(rates?.[code], settings),
    changeRate,
    openMainCurrency: () => router.push("/settings/main-currency"),
  };
}
