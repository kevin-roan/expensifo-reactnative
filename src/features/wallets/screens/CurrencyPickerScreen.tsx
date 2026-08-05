import { View } from "react-native";
import { router } from "expo-router";

import { Divider, Screen, ScreenHeader, SearchBar } from "@/components/ui";
import { currencies } from "@/placeholders";
import { currencyPickerCopy } from "@/placeholders/walletsExtra";
import { useThemedStyles } from "@/theme";

import { CurrencySelectRow } from "../components/CurrencySelectRow";
import { createStyles } from "./CurrencyPickerScreen.styles";

/** Wallet-scoped currency picker — the settings currency list lives elsewhere. */
export function CurrencyPickerScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen padded={false} scroll contentContainerStyle={styles.content}>
      <ScreenHeader
        centered
        title={currencyPickerCopy.title}
        onBack={() => router.back()}
      />
      <SearchBar value="" placeholder={currencyPickerCopy.searchPlaceholder} />
      <View style={styles.list}>
        {currencies.map((currency, index) => (
          <View key={currency.code}>
            {index > 0 ? <Divider /> : null}
            <CurrencySelectRow
              currency={currency}
              selected={Boolean(currency.isMain)}
              onPress={() => router.back()}
            />
          </View>
        ))}
      </View>
    </Screen>
  );
}
