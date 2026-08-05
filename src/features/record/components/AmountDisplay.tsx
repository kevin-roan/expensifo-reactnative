import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./AmountDisplay.styles";

type AmountDisplayProps = {
  currencySymbol: string;
  /** Pre-formatted placeholder string — never computed here. */
  amountLabel: string;
  walletCaption: string;
};

/** Big centred amount with a static caret bar. No formatting, no animation. */
export function AmountDisplay({
  currencySymbol,
  amountLabel,
  walletCaption,
}: AmountDisplayProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.amountRow}>
        <AppText variant="h2" color="textSecondary" style={styles.symbol}>
          {currencySymbol}
        </AppText>
        <AppText variant="amountHero" numberOfLines={1}>
          {amountLabel}
        </AppText>
        <View style={styles.caret} />
      </View>
      <AppText variant="caption" color="textTertiary" align="center">
        {walletCaption}
      </AppText>
    </View>
  );
}
