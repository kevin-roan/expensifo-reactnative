import { View } from "react-native";

import { GroupedBarChart } from "@/components/charts";
import {
  chartYAxisLabels,
  monthlyBars,
  overviewSummary,
  periodOptions,
} from "@/placeholders";
import { statisticsCopy } from "@/placeholders/statisticsExtra";
import { useThemedStyles } from "@/theme";
import { OverviewCard } from "./OverviewCard";
import { PeriodTabs } from "./PeriodTabs";
import { StatChartCard } from "./StatChartCard";
import { createStyles } from "./OverviewSection.styles";

/** Overview tab: period picker, totals card, monthly bar chart. */
export function OverviewSection() {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <PeriodTabs
        title={statisticsCopy.periodSectionTitle}
        options={periodOptions}
        selectedKey="monthly"
      />

      <OverviewCard
        title={statisticsCopy.summaryTitle}
        captionLabel={statisticsCopy.summaryCaption}
        rows={overviewSummary}
      />

      <StatChartCard
        title={statisticsCopy.barChartTitle}
        captionLabel={statisticsCopy.barChartCaption}
      >
        <GroupedBarChart data={monthlyBars} yAxisLabels={chartYAxisLabels} />
      </StatChartCard>
    </View>
  );
}
