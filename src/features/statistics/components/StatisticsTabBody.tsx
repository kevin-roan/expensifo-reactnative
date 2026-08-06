import { useMemo } from "react";
import { View } from "react-native";
import { ChartBar, ChartPie } from "phosphor-react-native";

import { EmptyState, IconButton } from "@/components/ui";
import type { Record as DomainRecord } from "@/db/repositories/records";
import { formatDateRange } from "@/lib/format";
import { endOfBucket, type AggregationMethod } from "@/lib/statistics";
import { usePreference } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import {
  useRecordsInBucket,
  useSingleSeriesBuckets,
  useTabControls,
} from "../hooks/useStatisticsTab";
import { openDrillRecords, openNestedStatistics, openRecord } from "../navigation";
import type { GroupBy } from "../types";
import {
  buildCategoryRows,
  buildPieSlices,
  buildRecordRows,
  buildTagRows,
} from "../breakdown";
import { buildOverview, convertedTotal, totalLabel, type StatsContext } from "../viewModel";
import { BreakdownCard } from "./BreakdownCard";
import { BucketBarChart } from "./BucketBarChart";
import { ChartBlock } from "./ChartBlock";
import { GroupByTokens } from "./GroupByTokens";
import { OverviewCard } from "./OverviewCard";
import { PieChartCard } from "./PieChartCard";
import { RecordsList } from "./RecordsList";
import { createStyles } from "./StatisticsTabBody.styles";

type StatisticsTabBodyProps = {
  /** Already narrowed to one category kind, transfers excluded. */
  records: DomainRecord[];
  from: Date;
  to: Date;
  method: AggregationMethod;
  context: StatsContext;
  direction: "income" | "expense" | "neutral";
  selectedBucket: Date | null;
  onSelectBucket: (date: Date | null) => void;
  initialGroupBy?: GroupBy;
  hideCategories?: boolean;
  hideTags?: boolean;
};

/** One expense or income tab: overview, chart, summary and the record list. */
export function StatisticsTabBody({
  records,
  from,
  to,
  method,
  context,
  direction,
  selectedBucket,
  onSelectBucket,
  initialGroupBy = "category",
  hideCategories = false,
  hideTags = false,
}: StatisticsTabBodyProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const sliceLimit = usePreference("statisticsPieChartCategoryCount");
  const controls = useTabControls(() => onSelectBucket(null), initialGroupBy);

  const buckets = useSingleSeriesBuckets(records, method, from, to);
  const visible = useRecordsInBucket(records, method, selectedBucket);

  const periodFrom = selectedBucket ?? from;
  const periodTo = selectedBucket ? endOfBucket(selectedBucket, method) : to;

  const overview = useMemo(
    () => buildOverview(visible, method, periodFrom, periodTo, context),
    [visible, method, periodFrom, periodTo, context],
  );
  const rows = useMemo(
    () =>
      controls.groupBy === "tag"
        ? buildTagRows(visible, context)
        : buildCategoryRows(visible, context),
    [visible, controls.groupBy, context],
  );
  const tagCount = useMemo(
    () => new Set(visible.flatMap((record) => record.tags)).size,
    [visible],
  );

  if (records.length === 0) {
    return <EmptyState icon="chartBar" title="No entries to show" />;
  }

  const rangeLabel = formatDateRange(periodFrom, periodTo, context.settings);
  const isTagGroup = controls.groupBy === "tag";

  return (
    <View style={styles.section}>
      <OverviewCard
        overview={overview}
        direction={direction}
        actions={
          <IconButton onPress={controls.toggleChart} variant="surface">
            {controls.showPie ? (
              <ChartBar size={theme.iconSize.md} color={theme.colors.icon} />
            ) : (
              <ChartPie size={theme.iconSize.md} color={theme.colors.icon} />
            )}
          </IconButton>
        }
      />

      {controls.showPie ? (
        <PieChartCard
          slices={buildPieSlices(
            rows,
            sliceLimit,
            convertedTotal(visible, context, true).currency,
            context.settings,
          )}
          centerLabel={overview.totalLabel}
          centerCaption={rangeLabel}
          emptyTitle="No entries to show"
        />
      ) : (
        <ChartBlock>
          <BucketBarChart
            buckets={buckets}
            selected={selectedBucket}
            onSelect={onSelectBucket}
          />
        </ChartBlock>
      )}

      <View style={styles.group}>
        <GroupByTokens
          value={controls.groupBy}
          onChange={controls.setGroupBy}
          tagCount={tagCount}
          hideCategories={hideCategories}
          hideTags={hideTags}
        />

        {controls.groupBy === "records" ? (
          <RecordsList
            records={buildRecordRows(visible, context)}
            emptyTitle="No entries found"
            onSelectRecord={openRecord}
          />
        ) : (
          <BreakdownCard
            rows={rows}
            emptyTitle={isTagGroup ? "No tags found" : "No entries found"}
            onSelectRow={(row) =>
              openDrillRecords({
                name: row.name,
                kind: isTagGroup ? "tag" : "category",
                categoryKind: row.categoryKind,
                from: periodFrom,
                to: periodTo,
                title: `${rangeLabel}: ${row.label}`,
              })
            }
            viewAll={
              selectedBucket
                ? {
                    label: isTagGroup ? "All tags" : "All categories",
                    amountLabel: totalLabel(visible, context, true),
                    onPress: () => openNestedStatistics(periodFrom, periodTo, rangeLabel),
                  }
                : undefined
            }
          />
        )}
      </View>
    </View>
  );
}
