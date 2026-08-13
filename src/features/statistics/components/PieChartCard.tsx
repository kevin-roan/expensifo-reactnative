import { DonutChart, colorRamp } from "@/components/charts";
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
  /** The selected slice id, dimming its siblings — the reference's tap-to-filter. */
  selectedKey?: string | null;
  /** Tapping a legend row selects its slice; tapping it again clears. */
  onSelectSlice?: (id: string) => void;
};

/**
 * Donut plus the shared legend. The swatches walk the same grey ramp the donut
 * draws its arcs with, so a wedge can be read back to its category, and the
 * percentages stack in one right-aligned mono column. The legend rows are the
 * slice selector: the selected entry keeps full ink while the rest dim.
 */
export function PieChartCard({
  slices,
  centerLabel,
  centerCaption,
  emptyTitle,
  selectedKey = null,
  onSelectSlice,
}: PieChartCardProps) {
  const theme = useTheme();

  if (slices.length === 0) {
    return <EmptyState icon="chartPie" title={emptyTitle} />;
  }

  // The same ramp the donut draws with — a legend whose swatches came from a
  // different pair of ends would label the chart with colours it never used.
  const ramp = colorRamp(theme.colors.seriesFrom, theme.colors.seriesTo, slices.length);

  return (
    <ChartBlock
      align="center"
      legend={
        <ChartLegend
          items={slices.map((slice, index) => ({
            key: slice.id,
            label: slice.label,
            valueLabel: slice.percentLabel,
            tint: ramp[index] ?? theme.colors.seriesFrom,
            selected: selectedKey === slice.id,
            muted: selectedKey !== null && selectedKey !== slice.id,
            onPress: onSelectSlice ? () => onSelectSlice(slice.id) : undefined,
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
