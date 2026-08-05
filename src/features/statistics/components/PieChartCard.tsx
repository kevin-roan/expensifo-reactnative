import { View } from "react-native";

import { DonutChart } from "@/components/charts";
import { Chip } from "@/components/ui";
import type { PieSlice } from "@/models";
import { useThemedStyles } from "@/theme";
import { StatChartCard } from "./StatChartCard";
import { createStyles } from "./PieChartCard.styles";

type PieChartCardProps = {
  title: string;
  captionLabel?: string;
  slices: PieSlice[];
  centerLabel: string;
  centerCaption: string;
};

/** Donut plus a wrapped chip legend of the slice labels. */
export function PieChartCard({
  title,
  captionLabel,
  slices,
  centerLabel,
  centerCaption,
}: PieChartCardProps) {
  const styles = useThemedStyles(createStyles);

  const legend = (
    <View style={styles.legend}>
      {slices.map((slice) => (
        <Chip key={slice.id} label={`${slice.label} · ${slice.percentLabel}`} size="sm" />
      ))}
    </View>
  );

  return (
    <StatChartCard title={title} captionLabel={captionLabel} centered footer={legend}>
      <DonutChart
        slices={slices}
        centerLabel={centerLabel}
        centerCaption={centerCaption}
      />
    </StatChartCard>
  );
}
