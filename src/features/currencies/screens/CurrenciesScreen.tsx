import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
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
import { staggerDelay, useTheme, useThemedStyles } from "@/theme";
import { CurrencyRow } from "../components/CurrencyRow";
import { InfoCard } from "../components/InfoCard";
import { MainCurrencyCard } from "../components/MainCurrencyCard";
import { useCurrenciesScreen } from "../hooks/useCurrenciesScreen";
import { createStyles } from "./CurrenciesScreen.styles";

/** Currencies page: the main currency over every other currency in use. */
export function CurrenciesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const screen = useCurrenciesScreen();

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader
        title="Currencies"
        onBack={() => router.back()}
        right={
          <IconButton onPress={screen.openAdd} variant="surface">
            <Plus size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
          </IconButton>
        }
      />

      <MainCurrencyCard
        code={screen.mainCurrency?.code ?? null}
        name={screen.mainCurrency?.name ?? ""}
        symbol={screen.mainCurrency?.symbol ?? ""}
        onPress={screen.openMainCurrency}
      />

      <SettingGroup title="Other currencies">
        {screen.items.length === 0 ? (
          <View style={styles.empty}>
            <InfoCard text="No other currencies yet. Add one to convert balances between wallets." />
          </View>
        ) : (
          screen.items.map((item, index) => (
            <Animated.View
              key={item.code}
              entering={FadeIn.duration(theme.durations.fast).delay(staggerDelay(index))}
            >
              {index > 0 ? <Divider inset /> : null}
              <CurrencyRow
                code={item.code}
                detail={item.detail}
                symbol={item.symbol}
                rateLabel={item.rateLabel}
                onPress={() => screen.openEdit(item.code)}
                onLongPress={() => screen.confirmRemove(item.code)}
              />
            </Animated.View>
          ))
        )}
      </SettingGroup>

      <SettingGroup title="More">
        <SettingNavRow
          icon="refresh"
          title="Conversion rates"
          subtitle="Price the currencies your wallets use"
          onPress={() => router.push("/settings/currency-rates")}
        />
      </SettingGroup>
    </Screen>
  );
}
