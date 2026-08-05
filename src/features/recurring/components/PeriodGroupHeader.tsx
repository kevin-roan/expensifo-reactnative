import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./PeriodGroupHeader.styles";

type PeriodGroupHeaderProps = {
  periodLabel: string;
  totalLabel: string;
};

/** Group header of the recurrent records list: period and its total. */
export function PeriodGroupHeader({ periodLabel, totalLabel }: PeriodGroupHeaderProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <AppText variant="labelStrong">{periodLabel}</AppText>
      <AppText variant="label" color="textSecondary">
        {totalLabel}
      </AppText>
    </View>
  );
}
