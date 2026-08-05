import { View } from "react-native";

import { AmountText, AppText, Divider, StatTile, Surface } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./DaySummaryCard.styles";

type DaySummaryCardProps = {
  periodLabel: string;
  captionLabel: string;
  incomeLabel: string;
  expenseLabel: string;
  balanceLabel: string;
};

/** Period totals for the selected month — all values are pre-formatted strings. */
export function DaySummaryCard({
  periodLabel,
  captionLabel,
  incomeLabel,
  expenseLabel,
  balanceLabel,
}: DaySummaryCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Surface intensity="light" radiusKey="lg" style={styles.card}>
      <View style={styles.headerRow}>
        <AppText variant="labelStrong">{periodLabel}</AppText>
        <AppText variant="caption" color="textSecondary">
          {captionLabel}
        </AppText>
      </View>

      <View style={styles.tiles}>
        <StatTile label="Income" value={incomeLabel} icon="salary" direction="income" />
        <StatTile label="Expense" value={expenseLabel} icon="bills" direction="expense" />
      </View>

      <Divider />

      <View style={styles.balanceRow}>
        <AppText variant="label" color="textSecondary">
          Balance
        </AppText>
        <AmountText value={balanceLabel} variant="amount" />
      </View>
    </Surface>
  );
}
