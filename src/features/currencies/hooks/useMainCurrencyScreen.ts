import { useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";

import {
  assignMainCurrencyToWalletsWithoutOne,
  getMainCurrency,
  setMainCurrency,
} from "@/db/repositories/currencies";
import { useDbQuery } from "@/hooks/useDbQuery";
import { currencySymbol, searchCatalog } from "@/lib/currencyCatalog";
import { usePreferencesStore } from "@/store/preferences";
import type { PickerCurrency } from "../components/CurrencyPickerList";

/**
 * The main-currency picker.
 *
 * Only the static catalogue is offered: every rate is expressed against this
 * code, and a user-defined currency has no rate of its own to anchor them.
 * Choosing one also offers to stamp it on wallets that carry no currency yet.
 */
export function useMainCurrencyScreen() {
  const [search, setSearch] = useState("");
  const current = useDbQuery(() => getMainCurrency(), ["currencies"]);

  const results = useMemo<PickerCurrency[]>(
    () =>
      searchCatalog(search).map((currency) => ({
        code: currency.code,
        name: currency.name,
        symbol: currencySymbol(currency.code),
      })),
    [search],
  );

  const select = useCallback(async (code: string) => {
    await setMainCurrency(code);
    // `setMainCurrency` writes the preference row directly, so the in-memory
    // preference cache the formatters read has to be refreshed from the DB.
    await usePreferencesStore.getState().hydrate();

    Alert.alert(
      "Assign currency",
      `Assign ${code} to all wallets that have no currency set?`,
      [
        { text: "No", style: "cancel", onPress: () => router.back() },
        {
          text: "Yes",
          onPress: () => {
            void assignMainCurrencyToWalletsWithoutOne(code).then(() => router.back());
          },
        },
      ],
    );
  }, []);

  return {
    search,
    setSearch,
    results,
    selectedCode: current.data ?? null,
    select,
  };
}
