import { Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { CaretRight } from "phosphor-react-native";

import { AmountText, AppText, Divider } from "@/components/ui";
import { durations } from "@/theme/animations";
import { useTheme, useThemedStyles } from "@/theme";

import type { WalletTotals } from "../types";
import { createStyles } from "./WalletsBalanceHeader.styles";

type WalletsBalanceHeaderProps = {
  totals: WalletTotals;
  expanded: boolean;
  onPressLabel: () => void;
  onPressTotal: () => void;
};

/** Filter label over the (optionally expanded) total balance. */
export function WalletsBalanceHeader({
  totals,
  expanded,
  onPressLabel,
  onPressTotal,
}: WalletsBalanceHeaderProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const showBreakdown = expanded && totals.canShowBreakdown;

  return (
    <View style={styles.hero}>
      <Pressable
        onPress={onPressLabel}
        hitSlop={theme.layout.hitSlop}
        style={styles.labelRow}
      >
        <AppText variant="caption" color="textSecondary">
          {totals.label}
        </AppText>
        <CaretRight size={theme.iconSize.xs} color={theme.colors.iconMuted} weight="bold" />
      </Pressable>

      <Pressable
        onPress={totals.canShowBreakdown ? onPressTotal : undefined}
        style={styles.total}
      >
        {showBreakdown ? (
          <Animated.View entering={FadeIn.duration(durations.base)} style={styles.breakdown}>
            {totals.rows.map((row) => (
              <View key={row.key} style={styles.bucket}>
                <AppText variant="caption" color="textSecondary">
                  {row.label}
                </AppText>
                <AmountText value={row.amountLabel} variant="amount" />
              </View>
            ))}
            {totals.convertedLabel ? (
              <View style={styles.bucket}>
                <Divider />
                <AppText variant="caption" color="textSecondary">
                  {totals.convertedCaption}
                </AppText>
                <AmountText value={totals.convertedLabel} variant="amount" />
              </View>
            ) : null}
          </Animated.View>
        ) : (
          <AppText variant="amountHero">{totals.totalLabel}</AppText>
        )}
      </Pressable>
    </View>
  );
}
