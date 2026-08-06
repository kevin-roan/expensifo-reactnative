import { DonutChart, greyRamp } from "@/components/charts";
import { EmptyState } from "@/components/ui";
import type { PieSlice } from "@/models";
import { useTheme } from "@/theme";

import { ChartBlock } from "./ChartBlock";
import { ChartLegend } from "./ChartLegend";
import { ChartReveal } from "./ChartReveal";

type PieChartCardProps = {
  slices: PieSlice[];
  centerLabel: string;
  centerCaption: string;
  emptyTitle: string;
};

/**
 * Donut plus the shared legend. The swatches walk the same grey ramp the donut
 * draws its arcs with, so a wedge can be read back to its category, and the
 * percentages stack in one right-aligned mono column.
 */
export function PieChartCard({
  slices,
  centerLabel,
  centerCaption,
  emptyTitle,
}: PieChartCardProps) {
  const theme = useTheme();

  if (slices.length === 0) {
    return <EmptyState icon="chartPie" title={emptyTitle} />;
  }

  const ramp = greyRamp(theme.colors.text, theme.colors.surfaceSunken, slices.length);

  return (
    <ChartBlock
      align="center"
      legend={
        <ChartLegend
          items={slices.map((slice, index) => ({
            key: slice.id,
            label: slice.label,
            valueLabel: slice.percentLabel,
            tint: ramp[index] ?? theme.colors.text,
          }))}
        />
      }
    >
      <ChartReveal signature={slices.map((slice) => slice.id).join("|")}>
        <DonutChart slices={slices} centerLabel={centerLabel} centerCaption={centerCaption} />
      </ChartReveal>
    </ChartBlock>
  );
}
