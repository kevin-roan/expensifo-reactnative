import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  AppText,
  Button,
  Divider,
  Screen,
  ScreenHeader,
  SearchBar,
} from "@/components/ui";
import { addCurrencyCopy, availableCurrencies } from "@/placeholders/currencies";
import { useThemedStyles } from "@/theme";
import { CurrencyRow } from "../components/CurrencyRow";
import { createStyles } from "./AddCurrencyScreen.styles";

/** Add-currency picker. */
export function AddCurrencyScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen
      scroll={false}
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button
            label={addCurrencyCopy.submitLabel}
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <ScreenHeader centered title={addCurrencyCopy.title} onBack={() => router.back()} />

      <SearchBar value="" placeholder={addCurrencyCopy.searchPlaceholder} />

      <AppText variant="overline" color="textTertiary">
        {addCurrencyCopy.sectionTitle}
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
            <CurrencyRow currency={currency} selected={index === 0} />
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
