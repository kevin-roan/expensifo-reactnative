import { useCallback, useEffect, useMemo, useRef } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";

import {
  CurrencyRemovalError,
  getEnabledCurrencies,
  getMainCurrency,
  removeEnabledCurrency,
} from "@/db/repositories/currencies";
import { useDbQuery } from "@/hooks/useDbQuery";
import { currencyName, currencySymbol } from "@/lib/currencyCatalog";
import { useFormatSettings } from "@/store/preferences";
import { formatRateLabel } from "../utils/rateText";

/** One row of the currencies list, pre-formatted. */
export type CurrencyListItem = {
  code: string;
  name: string;
  symbol: string;
  /** "Euro", or "Euro · no rate set" when the currency is unpriced. */
  detail: string;
  /** "1.0900 USD" — pre-formatted for the row's tabular mono column. */
  rateLabel: string;
};

function removalMessage(cause: unknown, code: string): string {
  if (cause instanceof CurrencyRemovalError) {
    return cause.reason === "main"
      ? `${code} cannot be removed because it is the main currency. Change the main currency first.`
      : `${code} cannot be removed because a wallet uses it.`;
  }
  return `${code} could not be removed.`;
}

/**
 * The currencies page: the enabled list, the main-currency header and the
 * removal path. With no main currency set the page cannot express a rate at
 * all, so — as in the reference — it sends the user to the picker on the first
 * frame it knows about.
 */
export function useCurrenciesScreen() {
  const settings = useFormatSettings();
  const query = useDbQuery(async () => {
    const [currencies, main] = await Promise.all([getEnabledCurrencies(), getMainCurrency()]);
    return { currencies, main };
  }, ["currencies"]);

  const main = query.data?.main ?? null;
  const prompted = useRef(false);

  useEffect(() => {
    if (query.loading || !query.data || prompted.current) return;
    if (query.data.main === null) {
      prompted.current = true;
      router.push("/settings/main-currency");
    }
  }, [query.data, query.loading]);

  const mainCurrency = useMemo(() => {
    if (!main) return null;
    const enabled = query.data?.currencies.find((currency) => currency.code === main);
    return {
      code: main,
      name: enabled?.name ?? currencyName(main),
      symbol: enabled?.symbol ?? currencySymbol(main),
    };
  }, [main, query.data]);

  const items = useMemo<CurrencyListItem[]>(() => {
    const currencies = query.data?.currencies ?? [];
    return currencies
      .filter((currency) => !currency.isMain)
      .map((currency) => {
        const base = { code: currency.code, name: currency.name, symbol: currency.symbol };
        // The rate leaves the name line so it can right-align into its own
        // column; an unpriced currency still fills that column, so the list
        // never loses the alignment on one bad row.
        if (currency.rate === null || main === null) {
          return { ...base, detail: `${currency.name} · no rate set`, rateLabel: "—" };
        }
        return {
          ...base,
          detail: currency.name,
          rateLabel: `${formatRateLabel(currency.rate, settings)} ${main}`,
        };
      });
  }, [main, query.data, settings]);

  const openMainCurrency = useCallback(() => router.push("/settings/main-currency"), []);

  const openAdd = useCallback(() => {
    if (main === null) {
      router.push("/settings/main-currency");
      return;
    }
    router.push("/settings/add-currency");
  }, [main]);

  const openEdit = useCallback((code: string) => {
    router.push({ pathname: "/settings/add-currency", params: { code } });
  }, []);

  const confirmRemove = useCallback((code: string) => {
    Alert.alert("Delete currency", `Remove ${code} from your currencies?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void removeEnabledCurrency(code).catch((cause: unknown) => {
            Alert.alert("Cannot remove currency", removalMessage(cause, code));
          });
        },
      },
    ]);
  }, []);

  return {
    loading: query.loading,
    mainCurrency,
    items,
    openMainCurrency,
    openAdd,
    openEdit,
    confirmRemove,
  };
}
