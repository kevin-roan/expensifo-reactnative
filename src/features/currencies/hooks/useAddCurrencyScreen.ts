import { useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import {
  addEnabledCurrency,
  getEnabledCurrencies,
  getMainCurrency,
} from "@/db/repositories/currencies";
import { useDbQuery } from "@/hooks/useDbQuery";
import { currencyName, currencySymbol, searchCatalog } from "@/lib/currencyCatalog";
import { usePreference, useFormatSettings } from "@/store/preferences";
import type { PickerCurrency } from "../components/CurrencyPickerList";
import { parseRate, toRateInput } from "../utils/rateText";

const RATE_ERROR = "Enter a conversion rate greater than zero.";

/**
 * Adding (or re-pricing) a currency, in the reference's two steps: pick from
 * the catalogue, then say what one unit of it is worth in the main currency.
 * Arriving with a `code` parameter is the edit path and starts on step two.
 */
export function useAddCurrencyScreen() {
  const params = useLocalSearchParams<{ code?: string }>();
  const editCode = typeof params.code === "string" && params.code ? params.code : null;

  const settings = useFormatSettings();
  const globalDigits = usePreference("decimalDigits");

  const query = useDbQuery(async () => {
    const [currencies, main] = await Promise.all([getEnabledCurrencies(), getMainCurrency()]);
    return { currencies, main };
  }, ["currencies"]);

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(editCode);
  const [rateText, setRateText] = useState("");
  const [decimalDigits, setDecimalDigits] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The edit path fills the rate once, when the currency has loaded; a later
  // refetch must not overwrite what is being typed.
  const [prefilled, setPrefilled] = useState(false);
  if (!prefilled && editCode && query.data) {
    const existing = query.data.currencies.find((currency) => currency.code === editCode);
    if (existing) {
      setPrefilled(true);
      setRateText(toRateInput(existing.rate, settings));
      setDecimalDigits(existing.decimalDigits);
    }
  }

  const enabledCodes = useMemo(
    () => new Set((query.data?.currencies ?? []).map((currency) => currency.code)),
    [query.data],
  );

  const results = useMemo<PickerCurrency[]>(
    () =>
      searchCatalog(search).map((currency) => ({
        code: currency.code,
        name: currency.name,
        symbol: currencySymbol(currency.code),
        note: enabledCodes.has(currency.code) ? "Already added" : undefined,
      })),
    [enabledCodes, search],
  );

  const main = query.data?.main ?? null;
  const mainSymbol = main ? currencySymbol(main) : "";

  const selectCode = useCallback(
    (code: string) => {
      if (enabledCodes.has(code) && code !== editCode) {
        Alert.alert("Already added", `${code} is already in your currencies.`);
        return;
      }
      setSelected(code);
      setError(null);
    },
    [editCode, enabledCodes],
  );

  const submit = useCallback(async () => {
    if (!selected) return;
    const rate = parseRate(rateText, settings);
    if (rate === null) {
      setError(RATE_ERROR);
      return;
    }
    await addEnabledCurrency(selected, rate, decimalDigits);
    router.back();
  }, [decimalDigits, rateText, selected, settings]);

  return {
    loading: query.loading,
    step: selected === null ? ("pick" as const) : ("rate" as const),
    isEditing: editCode !== null,
    search,
    setSearch,
    results,
    selected,
    selectCode,
    clearSelection: () => setSelected(editCode),
    selectedName: selected ? currencyName(selected) : "",
    selectedSymbol: selected ? currencySymbol(selected) : "",
    mainCode: main,
    mainSymbol,
    rateText,
    changeRate: (next: string) => {
      setRateText(next);
      setError(null);
    },
    decimalDigits,
    setDecimalDigits,
    globalDigits,
    error,
    submit,
    openCustomCurrency: () => router.push("/settings/custom-currency"),
  };
}
