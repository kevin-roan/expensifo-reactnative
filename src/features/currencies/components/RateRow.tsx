import { Pressable, View } from "react-native";
import { PencilSimple } from "phosphor-react-native";

import { AmountText, AppText } from "@/components/ui";
import type { Currency } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { createStyles } from "./RateRow.styles";

type RateRowProps = {
  currency: Currency;
  onPress?: () => void;
};

/** Code + name on the left, the pre-formatted rate label on the right. */
export function RateRow({ currency, onPress }: RateRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);


  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <CurrencySymbolTile symbol={currency.symbol} size="sm" />
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {currency.code}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {currency.name}
        </AppText>
      </View>
      <View style={styles.trailing}>
        <AmountText value={currency.rateLabel ?? "—"} variant="amount" />
        <PencilSimple
          size={theme.iconSize.sm}
          color={theme.colors.iconMuted}
          weight="bold"
        />
      </View>
    </Pressable>
  );
}
