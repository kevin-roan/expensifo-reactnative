import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./SeriesLegend.styles";

type SeriesLegendProps = {
  currentLabel: string;
  previousLabel: string;
};

/** Monochrome legend — a solid stroke is the current period, dashed the previous. */
export function SeriesLegend({ currentLabel, previousLabel }: SeriesLegendProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <View style={styles.item}>
        <View style={styles.stroke} />
        <AppText variant="caption" color="textSecondary">
          {currentLabel}
        </AppText>
      </View>
      <View style={styles.item}>
        <View style={[styles.stroke, styles.dashed]} />
        <AppText variant="caption" color="textTertiary">
          {previousLabel}
        </AppText>
      </View>
    </View>
  );
}
