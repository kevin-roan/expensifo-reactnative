import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import { AppText, Divider, Screen, ScreenHeader, SearchBar } from "@/components/ui";
import { availableCurrencies, mainCurrencyCopy } from "@/placeholders/currencies";
import { useThemedStyles } from "@/theme";
import { CurrencyRow } from "../components/CurrencyRow";
import { createStyles } from "./MainCurrencyScreen.styles";

/** Single-select list picking the main currency. */
export function MainCurrencyScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen scroll={false} contentContainerStyle={styles.content}>
      <ScreenHeader centered title={mainCurrencyCopy.title} onBack={() => router.back()} />

      <AppText variant="body" color="textSecondary">
        {mainCurrencyCopy.explanation}
      </AppText>

      <SearchBar value="" placeholder={mainCurrencyCopy.searchPlaceholder} />

      <AppText variant="overline" color="textTertiary">
        {mainCurrencyCopy.sectionTitle}
      </AppText>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {availableCurrencies.map((currency, index) => (
          <View key={currency.code}>
            {index > 0 ? <Divider inset /> : null}
            <CurrencyRow
              currency={currency}
              selected={index === 0}
              onPress={() => router.back()}
            />
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
