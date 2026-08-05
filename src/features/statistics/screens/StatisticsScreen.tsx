import { useState, type ReactNode } from "react";
import { router } from "expo-router";
import { CalendarBlank } from "phosphor-react-native";

import { IconButton, Screen, ScreenHeader, SegmentedControl } from "@/components/ui";
import {
  categoryPieSlices,
  groupByOptions,
  tagPieSlices,
  yearOptions,
} from "@/placeholders";
import {
  aggregatedCategoryItems,
  aggregatedTagItems,
  defaultStatisticsYear,
  statisticsCopy,
  statisticsTabs,
} from "@/placeholders/statisticsExtra";
import { useTheme, useThemedStyles } from "@/theme";
import { BreakdownSection } from "../components/BreakdownSection";
import { OverviewSection } from "../components/OverviewSection";
import { UnifiedBalanceCard } from "../components/UnifiedBalanceCard";
import { YearPickerSheet } from "../components/YearPickerSheet";
import { createStyles } from "./StatisticsScreen.styles";

/** Statistics page — overview, categories, tags and balance tabs. */
export function StatisticsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [activeTabKey, setActiveTabKey] = useState(statisticsTabs[0].key);
  const [yearSheetVisible, setYearSheetVisible] = useState(false);
  const [groupBySheetVisible, setGroupBySheetVisible] = useState(false);

  const breakdownControls = {
    groupByOptions,
    selectedGroupByKey: groupByOptions[0].key,
    selectedGroupByLabel: groupByOptions[0].label,
    groupBySheetVisible,
    onOpenGroupBySheet: () => setGroupBySheetVisible(true),
    onCloseGroupBySheet: () => setGroupBySheetVisible(false),
    onSelectItem: (id: string) => router.push(`/statistics/${id}`),
  };

  const renderActiveSection = (): ReactNode => {
    if (activeTabKey === "categories") {
      return (
        <BreakdownSection
          chartTitle="Spend by category"
          slices={categoryPieSlices}
          centerLabel={statisticsCopy.categoryDonutCenterLabel}
          centerCaption={statisticsCopy.categoryDonutCenterCaption}
          items={aggregatedCategoryItems}
          {...breakdownControls}
        />
      );
    }

    if (activeTabKey === "tags") {
      return (
        <BreakdownSection
          chartTitle="Spend by tag"
          slices={tagPieSlices}
          centerLabel={statisticsCopy.tagDonutCenterLabel}
          centerCaption={statisticsCopy.tagDonutCenterCaption}
          items={aggregatedTagItems}
          {...breakdownControls}
        />
      );
    }

    if (activeTabKey === "balance") {
      return (
        <UnifiedBalanceCard
          onOpenBalanceComparison={() => router.push("/statistics/balance")}
        />
      );
    }

    return <OverviewSection />;
  };

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader
        title={statisticsCopy.screenTitle}
        subtitle={defaultStatisticsYear}
        onBack={() => router.back()}
        right={
          <IconButton onPress={() => setYearSheetVisible(true)} variant="surface">
            <CalendarBlank size={theme.iconSize.md} color={theme.colors.icon} />
          </IconButton>
        }
      />

      <SegmentedControl
        segments={statisticsTabs.map((tab) => ({ key: tab.key, label: tab.label }))}
        value={activeTabKey}
        onChange={setActiveTabKey}
        style={styles.tabs}
      />

      {renderActiveSection()}

      <YearPickerSheet
        title={statisticsCopy.yearSheetTitle}
        years={yearOptions}
        selectedYear={defaultStatisticsYear}
        visible={yearSheetVisible}
        onClose={() => setYearSheetVisible(false)}
      />
    </Screen>
  );
}
