import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./ChartLegend.styles";

export type ChartLegendItem = {
  key: string;
  label: string;
  /** Optional trailing figure — printed in the mono, right-aligned column. */
  valueLabel?: string;
  /** Swatch fill; defaults to the accent. Monochrome only. */
  tint?: string;
  /** Draw the swatch in the muted tone instead of the accent. */
  muted?: boolean;
};

type ChartLegendProps = {
  items: ChartLegendItem[];
  /** `stack` for a per-series list, `inline` for two or three centred keys. */
  layout?: "stack" | "inline";
};

/**
 * The single legend for every statistics chart: one swatch → label gap, one row
 * gap, one truncation rule. Meaning comes from tone and weight, never hue.
 */
export function ChartLegend({ items, layout = "stack" }: ChartLegendProps) {
  const styles = useThemedStyles(createStyles);
  const stacked = layout === "stack";

  return (
    <View style={stacked ? styles.stack : styles.inline}>
      {items.map((item) => (
        <View key={item.key} style={styles.item}>
          <View
            style={[
              styles.swatch,
              item.muted && styles.muted,
              item.tint ? { backgroundColor: item.tint } : null,
            ]}
          />
          <AppText
            variant="caption"
            color={item.muted ? "textTertiary" : "textSecondary"}
            numberOfLines={1}
            style={stacked ? styles.label : null}
          >
            {item.label}
          </AppText>
          {item.valueLabel ? (
            <AppText variant="amountSmall" color="textSecondary" style={styles.value}>
              {item.valueLabel}
            </AppText>
          ) : null}
        </View>
      ))}
    </View>
  );
}
