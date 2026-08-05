import { View } from "react-native";

import { AmountText, AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { DayGroupView } from "../types";
import { createStyles } from "./DayGroupHeader.styles";

type DayGroupHeaderProps = {
  group: DayGroupView;
};

/** Day separator: the calendar day on the left, that day's total on the right. */
export function DayGroupHeader({ group }: DayGroupHeaderProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <AppText variant="h2" style={styles.day}>
        {group.dayLabel}
      </AppText>
      <View style={styles.labels}>
        <AppText variant="labelStrong" color="textSecondary" numberOfLines={1}>
          {group.weekdayLabel}
        </AppText>
        <AppText variant="caption" color="textTertiary" numberOfLines={1}>
          {group.monthYearLabel}
        </AppText>
      </View>
      <AmountText
        value={group.totalLabel}
        direction={group.totalDirection}
        variant="amountSmall"
      />
    </View>
  );
}
