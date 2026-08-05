import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";

import { Divider, EmptyState, ListRow, Screen, ScreenHeader, SearchBar } from "@/components/ui";
import { getEnabledCurrencies, getMainCurrency } from "@/db/repositories/currencies";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useThemedStyles } from "@/theme";

import { CurrencySelectRow } from "../components/CurrencySelectRow";
import { useCurrencyPickerBus } from "../hooks/currencyPickerBus";
import { filterCurrencyOptions, toCurrencyOptions } from "../hooks/walletFormLabels";
import { NO_CURRENCY_LABEL } from "../hooks/walletViewModels";
import { createStyles } from "./CurrencyPickerScreen.styles";

async function loadCurrencies() {
  const [currencies, mainCurrency] = await Promise.all([
    getEnabledCurrencies(),
    getMainCurrency(),
  ]);
  return { currencies, mainCurrency };
}

type CurrencyPickerScreenProps = {
  /** The wallet's current code, ticked in the list. */
  selected?: string;
};

/** Wallet-facing currency picker; the settings currency list lives elsewhere. */
export function CurrencyPickerScreen({ selected }: CurrencyPickerScreenProps) {
  const styles = useThemedStyles(createStyles);
  const [query, setQuery] = useState("");
  const publish = useCurrencyPickerBus((state) => state.publish);
  const { data, loading } = useDbQuery(loadCurrencies, ["currencies", "preferences"], []);
  const prompted = useRef(false);

  // Rates are expressed against the main currency, so it has to exist first.
  useEffect(() => {
    if (loading || !data || prompted.current) return;
    prompted.current = true;
    if (data.mainCurrency === null) router.push("/settings/main-currency");
  }, [data, loading]);

  const options = useMemo(
    () => filterCurrencyOptions(toCurrencyOptions(data?.currencies ?? []), query),
    [data?.currencies, query],
  );

  const choose = (code: string | null) => {
    publish(code);
    router.back();
  };

  return (
    <Screen padded={false} scroll contentContainerStyle={styles.content}>
      <ScreenHeader centered title="Select currency" onBack={() => router.back()} />
      <SearchBar
        value={query}
        onChangeText={setQuery}
        onClear={() => setQuery("")}
        placeholder="Search currency"
      />
      <View style={styles.list}>
        <ListRow
          title={NO_CURRENCY_LABEL}
          subtitle="Amounts show as plain numbers"
          onPress={() => choose(null)}
        />
        {options.map((currency) => (
          <View key={currency.code}>
            <Divider />
            <CurrencySelectRow
              currency={currency}
              selected={currency.code === selected}
              onPress={() => choose(currency.code)}
            />
          </View>
        ))}
      </View>
      {options.length === 0 && !loading ? (
        <EmptyState
          icon="world"
          title="No currency found"
          description="Add the currencies you use from the currency settings."
          actionLabel="Open currencies"
          onActionPress={() => router.push("/settings/currencies")}
        />
      ) : null}
    </Screen>
  );
}
