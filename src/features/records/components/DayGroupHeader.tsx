import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./DayGroupHeader.styles";

type DayGroupHeaderProps = {
  dateLabel: string;
  totalLabel: string;
};

/** Day separator: date on the left, the day's pre-formatted total on the right. */
export function DayGroupHeader({ dateLabel, totalLabel }: DayGroupHeaderProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <AppText variant="overline" color="textTertiary">
        {dateLabel}
      </AppText>
      <AppText variant="labelStrong" color="textSecondary">
        {totalLabel}
      </AppText>
    </View>
  );
}
