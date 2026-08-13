import { Pressable, View } from "react-native";

import { GroupedBarChart, type BarAnnotation } from "@/components/charts";
import { useTheme, useThemedStyles } from "@/theme";

import type { BucketView } from "../types";
import { ChartReveal } from "./ChartReveal";
import { createStyles } from "./BucketBarChart.styles";

type BucketBarChartProps = {
  buckets: BucketView[];
  /** The selected bucket start, or null. */
  selected: Date | null;
  /** Tapping the selected bucket again clears it — pass null through. */
  onSelect: (date: Date | null) => void;
  /** The dashed "Average" line, where the reference draws one. */
  annotation?: BarAnnotation;
  /** The cumulative line overlaid on the bars, one value per bucket. */
  overlayValues?: number[];
};

/**
 * The bar chart with a selection layer on top: one hit target per bucket,
 * aligned to the chart's equal-width bands. The bars themselves come from the
 * shared chart component, which has no notion of selection.
 */
export function BucketBarChart({
  buckets,
  selected,
  onSelect,
  annotation,
  overlayValues,
}: BucketBarChartProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  // The canvas height is a layout token, and the renderer reserves `xl` of it
  // for the x-axis strip — the overlay has to cover the plot, not the axis.
  const canvasHeight = theme.layout.chart.barHeight;
  const plotHeight = Math.max(0, canvasHeight - theme.spacing.xl);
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
          height={canvasHeight}
          annotation={annotation}
          overlayValues={overlayValues}
        />
      </ChartReveal>

      {/* The overlay starts where the plot does, so it clears the renderer's
          y-axis gutter exactly — the same token the chart sizes it from, or
          every hit target shifts off its band. */}
      <View
        style={[styles.overlay, { left: theme.layout.chart.axisGutter, height: plotHeight }]}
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
