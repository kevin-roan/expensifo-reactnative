import { View } from "react-native";
import { router } from "expo-router";

import { Sparkline } from "@/components/charts";
import { Screen } from "@/components/ui";
import { categoryDetail, recentTransactions } from "@/placeholders";
import {
  categoryStatisticsCopy,
  categorySummaryTiles,
  categoryTrendPoints,
} from "@/placeholders/statisticsExtra";
import { useThemedStyles } from "@/theme";
import { CategoryHero } from "../components/CategoryHero";
import { CategorySummaryTiles } from "../components/CategorySummaryTiles";
import { RecordsList } from "../components/RecordsList";
import { StatChartCard } from "../components/StatChartCard";
import { createStyles } from "./CategoryStatisticsScreen.styles";

type CategoryStatisticsScreenProps = {
  /** Route param, kept for identity only — nothing is fetched with it. */
  categoryId: string;
};

/** Drill-down for a single category or tag slice. */
export function CategoryStatisticsScreen({ categoryId }: CategoryStatisticsScreenProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen scroll padded={false} contentContainerStyle={styles.screen}>
      <CategoryHero
        title={categoryDetail.title}
        icon={categoryDetail.icon}
        totalLabel={categoryDetail.totalLabel}
        captionLabels={[
          categoryDetail.countLabel,
          categoryDetail.averageLabel,
          categoryDetail.periodLabel,
        ]}
        onBack={() => router.back()}
      />

      <View style={styles.sheet} testID={`category-statistics-${categoryId}`}>
        <StatChartCard
          title={categoryStatisticsCopy.trendTitle}
          captionLabel={categoryStatisticsCopy.trendCaption}
        >
          <Sparkline points={categoryTrendPoints} />
        </StatChartCard>

        <CategorySummaryTiles rows={categorySummaryTiles} />

        <RecordsList
          title={categoryStatisticsCopy.recordsTitle}
          records={recentTransactions}
          onSelectRecord={(id) => router.push(`/record/${id}`)}
        />
      </View>
    </Screen>
  );
}
