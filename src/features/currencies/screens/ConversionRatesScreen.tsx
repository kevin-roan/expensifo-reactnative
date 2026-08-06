import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { router } from "expo-router";

import {
  AppText,
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
} from "@/components/ui";
import { staggerDelay, useTheme, useThemedStyles } from "@/theme";
import { InfoCard } from "../components/InfoCard";
import { RateRow } from "../components/RateRow";
import { useConversionRatesScreen } from "../hooks/useConversionRatesScreen";
import { createStyles } from "./ConversionRatesScreen.styles";

/** Rates for every currency the active wallets use, saved as they are typed. */
export function ConversionRatesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const screen = useConversionRatesScreen();

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader title="Conversion rates" onBack={() => router.back()} />

      <SettingGroup title="Main currency">
        <SettingNavRow
          icon="cash"
          title="Main currency"
          subtitle={
            screen.mainCode
              ? `${screen.mainSymbol}  ${screen.mainCode}`
              : "Not set"
          }
          onPress={screen.openMainCurrency}
        />
      </SettingGroup>

      {screen.mainCode === null ? (
        <InfoCard text="Please set a main currency first. Every rate is expressed against it." />
      ) : screen.items.length === 0 ? (
        <InfoCard
          tone="done"
          text="No conversion rates needed. All your wallets use the same currency."
        />
      ) : (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="overline" color="textTertiary">
              Conversion rates
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {`These rates combine balances across wallets. Enter how much 1 unit of each currency is worth in ${screen.mainCode}.`}
            </AppText>
          </View>

          <View style={styles.list}>
            {screen.items.map((item, index) => (
              <Animated.View
                key={item.code}
                entering={FadeIn.duration(theme.durations.fast).delay(staggerDelay(index))}
              >
                {index > 0 ? <Divider /> : null}
                <RateRow
                  code={item.code}
                  symbol={item.symbol}
                  mainCode={screen.mainCode ?? ""}
                  mainSymbol={screen.mainSymbol}
                  value={screen.rateText(item.code)}
                  onChangeText={(next) => screen.changeRate(item.code, next)}
                  usedByLabel={item.usedByLabel}
                />
              </Animated.View>
            ))}
          </View>
        </View>
      )}
    </Screen>
  );
}
