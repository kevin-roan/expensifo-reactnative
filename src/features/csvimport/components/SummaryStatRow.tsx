import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./SummaryStatRow.styles";

type SummaryStatRowProps = {
  label: string;
  valueLabel: string;
};

/** Label / value line inside the import summary block. */
export function SummaryStatRow({ label, valueLabel }: SummaryStatRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <AppText variant="label" color="textSecondary">
        {label}
      </AppText>
      <AppText variant="labelStrong" numberOfLines={1} style={styles.value}>
        {valueLabel}
      </AppText>
    </View>
  );
}
