import { View } from "react-native";

import type { PeriodOption, PieSlice } from "@/models";
import type { AggregatedItem } from "@/placeholders/statisticsExtra";
import { statisticsCopy } from "@/placeholders/statisticsExtra";
import { useThemedStyles } from "@/theme";
import { AggregatedList } from "./AggregatedList";
import { GroupByDropdown } from "./GroupByDropdown";
import { PieChartCard } from "./PieChartCard";
import { createStyles } from "./BreakdownSection.styles";

type BreakdownSectionProps = {
  chartTitle: string;
  slices: PieSlice[];
  centerLabel: string;
  centerCaption: string;
  items: AggregatedItem[];
  groupByOptions: PeriodOption[];
  selectedGroupByKey: string;
  selectedGroupByLabel: string;
  groupBySheetVisible: boolean;
  onOpenGroupBySheet: () => void;
  onCloseGroupBySheet: () => void;
  onSelectItem: (id: string) => void;
};

/** Shared layout for the Categories and Tags tabs. */
export function BreakdownSection({
  chartTitle,
  slices,
  centerLabel,
  centerCaption,
  items,
  groupByOptions,
  selectedGroupByKey,
  selectedGroupByLabel,
  groupBySheetVisible,
  onOpenGroupBySheet,
  onCloseGroupBySheet,
  onSelectItem,
}: BreakdownSectionProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <GroupByDropdown
        title={statisticsCopy.breakdownTitle}
        sheetTitle={statisticsCopy.groupBySheetTitle}
        label={selectedGroupByLabel}
        options={groupByOptions}
        selectedKey={selectedGroupByKey}
        sheetVisible={groupBySheetVisible}
        onOpen={onOpenGroupBySheet}
        onClose={onCloseGroupBySheet}
      />

      <PieChartCard
        title={chartTitle}
        captionLabel={statisticsCopy.summaryCaption}
        slices={slices}
        centerLabel={centerLabel}
        centerCaption={centerCaption}
      />

      <AggregatedList items={items} onSelectItem={onSelectItem} />
    </View>
  );
}
