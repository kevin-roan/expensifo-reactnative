import { View } from "react-native";

import { LineChart } from "@/components/charts";
import { Card, IconTile, ListRow } from "@/components/ui";
import { balanceSeries, chartYAxisLabels } from "@/placeholders";
import { balanceComparisonCopy, statisticsCopy } from "@/placeholders/statisticsExtra";
import { useThemedStyles } from "@/theme";
import { SeriesLegend } from "./SeriesLegend";
import { StatChartCard } from "./StatChartCard";
import { createStyles } from "./UnifiedBalanceCard.styles";

type UnifiedBalanceCardProps = {
  onOpenBalanceComparison: () => void;
};

/** Balance tab: comparison entry point plus a trend preview. */
export function UnifiedBalanceCard({
  onOpenBalanceComparison,
}: UnifiedBalanceCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <Card variant="surface" radiusKey="lg" padded={false} style={styles.navCard}>
        <ListRow
          title={statisticsCopy.balanceNavTitle}
          subtitle={statisticsCopy.balanceNavSubtitle}
          left={<IconTile name="chartLine" size="sm" shape="squircle" />}
          showChevron
          onPress={onOpenBalanceComparison}
        />
      </Card>

      <StatChartCard
        title={statisticsCopy.balanceChartTitle}
        captionLabel={statisticsCopy.balanceChartCaption}
        footer={
          <SeriesLegend
            currentLabel={balanceComparisonCopy.currentLegendLabel}
            previousLabel={balanceComparisonCopy.previousLegendLabel}
          />
        }
      >
        <LineChart series={balanceSeries} yAxisLabels={chartYAxisLabels} />
      </StatChartCard>
    </View>
  );
}
