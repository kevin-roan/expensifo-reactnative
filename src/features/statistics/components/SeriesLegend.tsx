import { ChartLegend } from "./ChartLegend";

type SeriesLegendProps = {
  /** The solid, accented series — the first bar of each pair. */
  primaryLabel: string;
  /** The muted series — the second bar. */
  secondaryLabel: string;
};

/** Monochrome legend for the paired bar chart: meaning is tone, never hue. */
export function SeriesLegend({ primaryLabel, secondaryLabel }: SeriesLegendProps) {
  return (
    <ChartLegend
      layout="inline"
      items={[
        { key: "primary", label: primaryLabel },
        { key: "secondary", label: secondaryLabel, muted: true },
      ]}
    />
  );
}
