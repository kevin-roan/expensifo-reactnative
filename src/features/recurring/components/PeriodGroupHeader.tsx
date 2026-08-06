import { View } from "react-native";

import { AmountText, AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./PeriodGroupHeader.styles";

type PeriodGroupHeaderProps = {
  periodLabel: string;
  totalLabel: string;
};

/** Group header of the recurrent records list: period and its total. */
export function PeriodGroupHeader({ periodLabel, totalLabel }: PeriodGroupHeaderProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <AppText variant="labelStrong">{periodLabel}</AppText>
      {/* The total is money, so it is mono — and it lands in the same right
          column as the amounts of the rows below it. */}
      <AmountText value={totalLabel} variant="amountSmall" tint={theme.colors.textSecondary} />
    </View>
  );
}
