import { View } from "react-native";

import { AmountText, AppText, Card } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { SummaryView } from "../types";
import { createStyles } from "./DaySummaryCard.styles";

type DaySummaryCardProps = {
  summary: SummaryView;
};

/** Income / expenses / balance for the visible period. */
export function DaySummaryCard({ summary }: DaySummaryCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="outline" radiusKey="lg" style={styles.card}>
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
