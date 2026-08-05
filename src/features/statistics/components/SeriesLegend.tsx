import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./SeriesLegend.styles";

type SeriesLegendProps = {
  /** The solid, accented series — the first bar of each pair. */
  primaryLabel: string;
  /** The muted series — the second bar. */
  secondaryLabel: string;
};

/** Monochrome legend: meaning comes from weight, never hue. */
export function SeriesLegend({ primaryLabel, secondaryLabel }: SeriesLegendProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <View style={styles.item}>
        <View style={styles.swatch} />
        <AppText variant="caption" color="textSecondary">
          {primaryLabel}
        </AppText>
      </View>
      <View style={styles.item}>
        <View style={[styles.swatch, styles.muted]} />
        <AppText variant="caption" color="textTertiary">
          {secondaryLabel}
        </AppText>
      </View>
    </View>
  );
}
