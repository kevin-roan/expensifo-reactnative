import { Pressable, View } from "react-native";
import { CaretRight } from "phosphor-react-native";

import { AmountText, AppText, Card } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { SummaryView } from "../types";
import { createStyles } from "./DaySummaryCard.styles";

type DaySummaryCardProps = {
  summary: SummaryView;
  /** Opens the wallet filter picker, as the reference's wallet row does. */
  onWalletPress: () => void;
};

/**
 * Income / expenses / balance for the visible period, transfers excluded,
 * under a tappable row showing the selected wallets and their balance.
 */
export function DaySummaryCard({ summary, onWalletPress }: DaySummaryCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="outline" radiusKey="lg" style={styles.card}>
      <Pressable
        onPress={onWalletPress}
        hitSlop={theme.layout.hitSlop}
        style={({ pressed }) => [
          styles.walletRow,
          pressed && { opacity: theme.opacity.pressed },
        ]}
      >
        <AppText variant="bodyMedium" numberOfLines={1} style={styles.walletLabel}>
          {summary.walletLabel}
        </AppText>
        <AppText variant="amount" numberOfLines={1}>
          {summary.walletBalanceLabel}
        </AppText>
        <CaretRight size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
      </Pressable>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <AppText variant="overline" color="textTertiary">
            Income
          </AppText>
          <AmountText
            value={summary.incomeLabel}
            direction={summary.colorize ? "income" : "neutral"}
            variant="amountSmall"
            showArrow={summary.colorize}
          />
        </View>
        <View style={styles.separator} />
        <View style={styles.stat}>
          <AppText variant="overline" color="textTertiary">
            Expenses
          </AppText>
          <AmountText
            value={summary.expenseLabel}
            direction={summary.colorize ? "expense" : "neutral"}
            variant="amountSmall"
            showArrow={summary.colorize}
          />
        </View>
        <View style={styles.separator} />
        <View style={styles.stat}>
          <AppText variant="overline" color="textTertiary">
            Balance
          </AppText>
          <AmountText
            value={summary.balanceLabel}
            direction={summary.balanceDirection}
            variant="amountSmall"
          />
        </View>
      </View>
    </Card>
  );
}
