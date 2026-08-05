import { View } from "react-native";

import { DonutChart } from "@/components/charts";
import { Chip, EmptyState } from "@/components/ui";
import type { PieSlice } from "@/models";
import { useThemedStyles } from "@/theme";

import { ChartReveal } from "./ChartReveal";
import { createStyles } from "./PieChartCard.styles";

type PieChartCardProps = {
  slices: PieSlice[];
  centerLabel: string;
  centerCaption: string;
  emptyTitle: string;
};

/** Donut plus a chip legend of the slices, each carrying its own percentage. */
export function PieChartCard({
  slices,
  centerLabel,
  centerCaption,
  emptyTitle,
}: PieChartCardProps) {
  const styles = useThemedStyles(createStyles);

  if (slices.length === 0) {
    return <EmptyState icon="chartPie" title={emptyTitle} />;
  }

  return (
    <View style={styles.root}>
      <ChartReveal signature={slices.map((slice) => slice.id).join("|")}>
        <View style={styles.chart}>
          <DonutChart
            slices={slices}
            centerLabel={centerLabel}
            centerCaption={centerCaption}
          />
        </View>
      </ChartReveal>

      <View style={styles.legend}>
        {slices.map((slice) => (
          <Chip key={slice.id} label={`${slice.label} · ${slice.percentLabel}`} size="sm" />
        ))}
      </View>
    </View>
  );
}
