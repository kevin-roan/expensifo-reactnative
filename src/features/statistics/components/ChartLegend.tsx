import { Pressable, View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./ChartLegend.styles";

export type ChartLegendItem = {
  key: string;
  label: string;
  /** Optional trailing figure — printed in the mono, right-aligned column. */
  valueLabel?: string;
  /** Swatch fill; defaults to the accent. Always a resolved theme token. */
  tint?: string;
  /** Draw the entry in the muted tone — a de-emphasised series, or a slice
   *  dimmed because another one is selected. */
  muted?: boolean;
  /** The selected slice: full-strength ink against its dimmed siblings. */
  selected?: boolean;
  /** When set the row is a control — the pie's slice selector. */
  onPress?: () => void;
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

  const renderBody = (item: ChartLegendItem) => {
    const inkColor = item.selected ? "text" : item.muted ? "textTertiary" : "textSecondary";
    return (
      <>
        <View
          style={[
            styles.swatch,
            item.tint ? { backgroundColor: item.tint } : null,
            item.muted && styles.muted,
          ]}
        />
        <AppText
          variant="caption"
          color={inkColor}
          numberOfLines={1}
          style={stacked ? styles.label : styles.labelInline}
        >
          {item.label}
        </AppText>
        {item.valueLabel ? (
          <AppText variant="amountSmall" color={inkColor} style={styles.value}>
            {item.valueLabel}
          </AppText>
        ) : null}
      </>
    );
  };

  return (
    <View style={stacked ? styles.stack : styles.inline}>
      {items.map((item) =>
        item.onPress ? (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityState={{ selected: item.selected === true }}
            onPress={item.onPress}
            style={({ pressed }) => [styles.item, styles.control, pressed && styles.pressed]}
          >
            {renderBody(item)}
          </Pressable>
        ) : (
          <View key={item.key} style={styles.item}>
            {renderBody(item)}
          </View>
        ),
      )}
    </View>
  );
}
