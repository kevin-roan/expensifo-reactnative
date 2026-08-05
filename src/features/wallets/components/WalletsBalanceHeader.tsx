import { Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { CaretRight } from "phosphor-react-native";

import { AppText, Divider } from "@/components/ui";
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
    <View style={styles.block}>
      <Pressable onPress={onPressLabel} style={styles.labelRow}>
        <AppText variant="caption" color="textSecondary">
          {totals.label}
        </AppText>
        <CaretRight size={theme.iconSize.xs} color={theme.colors.iconMuted} weight="bold" />
      </Pressable>

      <Pressable onPress={totals.canShowBreakdown ? onPressTotal : undefined}>
        {showBreakdown ? (
          <Animated.View entering={FadeIn.duration(durations.base)} style={styles.breakdown}>
            {totals.rows.map((row) => (
              <View key={row.key} style={styles.bucket}>
                <AppText variant="caption" color="textSecondary">
                  {row.label}
                </AppText>
                <AppText variant="h2">{row.amountLabel}</AppText>
              </View>
            ))}
            {totals.convertedLabel ? (
              <View style={styles.bucket}>
                <Divider />
                <AppText variant="caption" color="textSecondary">
                  {totals.convertedCaption}
                </AppText>
                <AppText variant="h2">{totals.convertedLabel}</AppText>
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
