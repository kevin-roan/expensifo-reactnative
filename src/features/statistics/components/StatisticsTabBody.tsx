import { useMemo } from "react";
import { View } from "react-native";
import { ChartBar, ChartPie } from "phosphor-react-native";

import { EmptyState, IconButton } from "@/components/ui";
import type { Record as DomainRecord } from "@/db/repositories/records";
import { formatDateRange } from "@/lib/format";
import { endOfBucket, OTHER_BUCKET, type AggregationMethod } from "@/lib/statistics";
import { usePreference } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import {
  useRecordsInBucket,
  useSingleSeriesBuckets,
  useTabControls,
} from "../hooks/useStatisticsTab";
import { openDrillRecords, openNestedStatistics, openRecord } from "../navigation";
import { filterBySlice } from "../selection";
import type { GroupBy } from "../types";
import { buildCategoryRows, buildPieSlices, buildTagRows, OTHERS_LABEL } from "../breakdown";
import { buildOverview, totalLabel, type StatsContext } from "../viewModel";
import { BreakdownCard } from "./BreakdownCard";
import { BucketBarChart } from "./BucketBarChart";
import { ChartBlock } from "./ChartBlock";
import { GroupByTokens } from "./GroupByTokens";
import { OverviewCard } from "./OverviewCard";
import { PieChartCard } from "./PieChartCard";
import { RecordsList } from "./RecordsList";
import { createStyles } from "./StatisticsTabBody.styles";

const AVERAGE_ANNOTATION_LABEL = "Average";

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
  const controls = useTabControls(() => onSelectBucket(null), initialGroupBy, true);
  const isTagGroup = controls.groupBy === "tag";

  // Grouping by tag charts and totals ONLY tagged records, as the reference does.
  const visualized = useMemo(
    () => (isTagGroup ? records.filter((record) => record.tags.length > 0) : records),
    [records, isTagGroup],
  );

  const buckets = useSingleSeriesBuckets(visualized, method, from, to);

  // The reference's Average annotation: the mean over the NON-EMPTY buckets —
  // it divides by the aggregated records, not by the chart window's width.
  const average = useMemo(() => {
    const populated = buckets.filter((bucket) => bucket.incomeValue !== 0);
    const sum = populated.reduce((running, bucket) => running + bucket.incomeValue, 0);
    return sum / Math.max(1, populated.length);
  }, [buckets]);

  const inBucket = useRecordsInBucket(visualized, method, selectedBucket);
  const visible = useMemo(
    () => filterBySlice(inBucket, controls.slice),
    [inBucket, controls.slice],
  );

  const periodFrom = selectedBucket ?? from;
  const periodTo = selectedBucket ? endOfBucket(selectedBucket, method) : to;
  const hasSelection = selectedBucket !== null || controls.slice !== null;

  // Average and median always cover the whole period; only the main figure
  // narrows to the selected bar or slice — exactly the reference's overview.
  const overview = useMemo(() => {
    const base = buildOverview(visualized, method, from, to, context);
    return hasSelection ? { ...base, totalLabel: totalLabel(visible, context, true) } : base;
  }, [visualized, method, from, to, context, hasSelection, visible]);

  // The pie always shows the whole period; the summary reflects the selection.
  const pieRows = useMemo(
    () => (isTagGroup ? buildTagRows(visualized, context) : buildCategoryRows(visualized, context)),
    [visualized, isTagGroup, context],
  );
  const slices = useMemo(
    () =>
      buildPieSlices(pieRows, sliceLimit, context.settings),
    [pieRows, sliceLimit, context],
  );
  const rows = useMemo(
    () => (isTagGroup ? buildTagRows(visible, context) : buildCategoryRows(visible, context)),
    [visible, isTagGroup, context],
  );
  const tagCount = useMemo(
    () => new Set(visible.flatMap((record) => record.tags)).size,
    [visible],
  );

  if (records.length === 0) {
    return <EmptyState icon="chartBar" title="No entries to show" />;
  }

  const rangeLabel = formatDateRange(periodFrom, periodTo, context.settings);

  const selectSlice = (id: string) => {
    const isOthers = id === OTHER_BUCKET;
    const row = pieRows.find((pieRow) => pieRow.key === id);
    controls.selectSlice({
      key: id,
      name: isOthers ? OTHERS_LABEL : (row?.name ?? ""),
      kind: isTagGroup ? "tag" : "category",
      topNames: slices.filter((slice) => slice.id !== OTHER_BUCKET).map((slice) => slice.label),
      isOthers,
    });
  };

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
          slices={slices}
          centerLabel={overview.totalLabel}
          centerCaption={rangeLabel}
          emptyTitle="No entries to show"
          selectedKey={controls.slice?.key ?? null}
          onSelectSlice={selectSlice}
        />
      ) : (
        <ChartBlock>
          <BucketBarChart
            buckets={buckets}
            selected={selectedBucket}
            onSelect={onSelectBucket}
            annotation={{ value: average, label: AVERAGE_ANNOTATION_LABEL }}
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
            records={visible}
            context={context}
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
                    amountLabel: totalLabel(inBucket, context, true),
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
