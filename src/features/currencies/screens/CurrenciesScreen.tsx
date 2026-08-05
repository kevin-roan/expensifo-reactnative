import { View } from "react-native";
import { router } from "expo-router";
import { Plus } from "phosphor-react-native";

import {
  Divider,
  IconButton,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
} from "@/components/ui";
import { currencies } from "@/placeholders";
import { currencyCopy } from "@/placeholders/currencies";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencyRow } from "../components/CurrencyRow";
import { MainCurrencyCard } from "../components/MainCurrencyCard";
import { createStyles } from "./CurrenciesScreen.styles";

/** Currencies page: main currency card over the active currency list. */
export function CurrenciesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader
        title={currencyCopy.listTitle}
        onBack={() => router.back()}
        right={
          <IconButton onPress={() => router.push("/settings/add-currency")} variant="surface">
            <Plus size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
          </IconButton>
        }
      />

      <MainCurrencyCard
        currency={currencies[0]}
        onPress={() => router.push("/settings/main-currency")}
      />

      <SettingGroup title={currencyCopy.activeGroupTitle}>
        {currencies.slice(1).map((currency, index) => (
          <View key={currency.code}>
            {index > 0 ? <Divider inset /> : null}
            <CurrencyRow currency={currency} showMenu />
          </View>
        ))}
      </SettingGroup>

      <SettingGroup title={currencyCopy.moreGroupTitle}>
        <SettingNavRow
          icon="design"
          title={currencyCopy.customRowTitle}
          subtitle={currencyCopy.customRowSubtitle}
          onPress={() => router.push("/settings/custom-currency")}
        />
        <Divider inset />
        <SettingNavRow
          icon="refresh"
          title={currencyCopy.ratesRowTitle}
          subtitle={currencyCopy.ratesRowSubtitle}
          onPress={() => router.push("/settings/currency-rates")}
        />
      </SettingGroup>
    </Screen>
  );
}
