import { View } from "react-native";
import { CaretRight } from "phosphor-react-native";

import { AppText, Badge, Card } from "@/components/ui";
import type { Currency } from "@/models";
import { currencyCopy } from "@/placeholders/currencies";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { createStyles } from "./MainCurrencyCard.styles";

type MainCurrencyCardProps = {
  currency: Currency;
  onPress?: () => void;
};

/** Hero card for the main currency — taps through to the picker. */
export function MainCurrencyCard({ currency, onPress }: MainCurrencyCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="outline" elevated="low" onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <CurrencySymbolTile symbol={currency.symbol} size="lg" />
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <AppText variant="h2">{currency.code}</AppText>
            <Badge label={currencyCopy.mainBadgeLabel} variant="solid" />
          </View>
          <AppText variant="body" color="textSecondary" numberOfLines={1}>
            {currency.name}
          </AppText>
        </View>
        <CaretRight size={theme.iconSize.md} color={theme.colors.iconMuted} weight="bold" />
      </View>
      <AppText variant="caption" color="textTertiary">
        {currencyCopy.mainCardCaption}
      </AppText>
    </Card>
  );
}
