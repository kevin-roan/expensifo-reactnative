import { router } from "expo-router";

import { LineChart } from "@/components/charts";
import { Screen, ScreenHeader } from "@/components/ui";
import {
  balanceSeries,
  chartYAxisLabels,
  overviewSummary,
  periodOptions,
} from "@/placeholders";
import { balanceComparisonCopy } from "@/placeholders/statisticsExtra";
import { useThemedStyles } from "@/theme";
import { OverviewCard } from "../components/OverviewCard";
import { PeriodTabs } from "../components/PeriodTabs";
import { SeriesLegend } from "../components/SeriesLegend";
import { StatChartCard } from "../components/StatChartCard";
import { createStyles } from "./BalanceComparisonScreen.styles";

/** Current period against the previous one — chart plus a side-by-side list. */
export function BalanceComparisonScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader
        centered
        title={balanceComparisonCopy.screenTitle}
        onBack={() => router.back()}
      />

      <PeriodTabs options={periodOptions} selectedKey="monthly" />

      <StatChartCard
        title={balanceComparisonCopy.chartTitle}
        captionLabel={balanceComparisonCopy.chartCaption}
        footer={
          <SeriesLegend
            currentLabel={balanceComparisonCopy.currentLegendLabel}
            previousLabel={balanceComparisonCopy.previousLegendLabel}
          />
        }
      >
        <LineChart series={balanceSeries} yAxisLabels={chartYAxisLabels} height={220} />
      </StatChartCard>

      <OverviewCard title={balanceComparisonCopy.comparisonTitle} rows={overviewSummary} />
    </Screen>
  );
}
