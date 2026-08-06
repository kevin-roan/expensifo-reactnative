import { LineChart } from "@/components/charts";

import type { BucketView } from "../types";
import { ChartBlock } from "./ChartBlock";
import { ChartLegend } from "./ChartLegend";
import { ChartReveal } from "./ChartReveal";

const SERIES_LABEL = "Cumulative balance";

type BalanceLineChartProps = {
  buckets: BucketView[];
  /** The running balance, one entry per bucket. */
  cumulative: number[];
};

/** The optional cumulative line, framed exactly like every other chart. */
export function BalanceLineChart({ buckets, cumulative }: BalanceLineChartProps) {
  return (
    <ChartBlock
      legend={
        <ChartLegend layout="inline" items={[{ key: "cumulative", label: SERIES_LABEL }]} />
      }
    >
      <ChartReveal signature={`cumulative-${buckets.length}`}>
        <LineChart
          series={[
            {
              key: "cumulative",
              label: SERIES_LABEL,
              emphasis: "primary",
              points: buckets.map((bucket, index) => ({
                label: bucket.key,
                value: cumulative[index] ?? 0,
              })),
            },
          ]}
        />
      </ChartReveal>
    </ChartBlock>
  );
}
