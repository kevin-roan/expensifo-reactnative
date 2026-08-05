import { Pressable, View } from "react-native";

import { GroupedBarChart } from "@/components/charts";
import { useTheme, useThemedStyles } from "@/theme";

import type { BucketView } from "../types";
import { ChartReveal } from "./ChartReveal";
import { createStyles } from "./BucketBarChart.styles";

const CHART_HEIGHT = 200;

type BucketBarChartProps = {
  buckets: BucketView[];
  /** The selected bucket start, or null. */
  selected: Date | null;
  /** Tapping the selected bucket again clears it — pass null through. */
  onSelect: (date: Date | null) => void;
};

/**
 * The bar chart with a selection layer on top: one hit target per bucket,
 * aligned to the chart's equal-width bands. The bars themselves come from the
 * shared chart component, which has no notion of selection.
 */
export function BucketBarChart({ buckets, selected, onSelect }: BucketBarChartProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const plotHeight = Math.max(0, CHART_HEIGHT - theme.spacing.xl);
  const selectedTime = selected?.getTime() ?? null;
  const signature = buckets.map((bucket) => bucket.key).join("|");

  return (
    <View style={styles.root}>
      <ChartReveal signature={signature}>
        <GroupedBarChart
          data={buckets.map((bucket) => ({
            label: bucket.key,
            incomeValue: bucket.incomeValue,
            expenseValue: bucket.expenseValue,
          }))}
          height={CHART_HEIGHT}
        />
      </ChartReveal>

      <View
        style={[styles.overlay, { left: theme.spacing.xxxl, height: plotHeight }]}
        pointerEvents="box-none"
      >
        {buckets.map((bucket) => {
          const isSelected = bucket.date.getTime() === selectedTime;
          return (
            <Pressable
              key={bucket.key}
              accessibilityRole="button"
              accessibilityLabel={bucket.key}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(isSelected ? null : bucket.date)}
              style={[styles.cell, isSelected && styles.cellSelected]}
            />
          );
        })}
      </View>
    </View>
  );
}
