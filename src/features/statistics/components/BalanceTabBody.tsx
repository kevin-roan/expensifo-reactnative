import { useMemo, useState } from "react";
import { View } from "react-native";
import { ArrowsLeftRight, ChartLine, Minus, Wallet } from "phosphor-react-native";

import { LineChart } from "@/components/charts";
import { EmptyState, IconButton } from "@/components/ui";
import type { Record as DomainRecord } from "@/db/repositories/records";
import { formatDateRange } from "@/lib/format";
import { endOfBucket, type AggregationMethod } from "@/lib/statistics";
import { useTheme, useThemedStyles } from "@/theme";

import {
  useBalanceBuckets,
  useRecordsInBucket,
  useTabControls,
} from "../hooks/useStatisticsTab";
import { openDrillBalance, openNestedStatistics, openRecord } from "../navigation";
import type { GroupBy } from "../types";
import { buildCategoryRows, buildRecordRows, buildTagRows } from "../breakdown";
import { buildOverview, totalLabel, type StatsContext } from "../viewModel";
import { BreakdownCard } from "./BreakdownCard";
import { BucketBarChart } from "./BucketBarChart";
import { ChartReveal } from "./ChartReveal";
import { GroupByTokens } from "./GroupByTokens";
import { OverviewCard } from "./OverviewCard";
import { RecordsList } from "./RecordsList";
import { SeriesLegend } from "./SeriesLegend";
import { createStyles } from "./StatisticsTabBody.styles";

type BalanceTabBodyProps = {
  records: DomainRecord[];
  from: Date;
  to: Date;
  method: AggregationMethod;
  context: StatsContext;
  selectedBucket: Date | null;
  onSelectBucket: (date: Date | null) => void;
  initialGroupBy?: GroupBy;
  hideCategories?: boolean;
  hideTags?: boolean;
};

/** The balance tab: the unified balance card plus the comparison chart. */
export function BalanceTabBody({
  records,
  from,
  to,
  method,
  context,
  selectedBucket,
  onSelectBucket,
  initialGroupBy = "category",
  hideCategories = false,
  hideTags = false,
}: BalanceTabBodyProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const controls = useTabControls(() => onSelectBucket(null), initialGroupBy);
  const [showNet, setShowNet] = useState(true);
  const [showCumulative, setShowCumulative] = useState(false);

  const { buckets, net, cumulative } = useBalanceBuckets(records, method, from, to);
  const visible = useRecordsInBucket(records, method, selectedBucket);

  const periodFrom = selectedBucket ?? from;
  const periodTo = selectedBucket ? endOfBucket(selectedBucket, method) : to;

  const overview = useMemo(
    () => buildOverview(visible, method, periodFrom, periodTo, context, true),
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
  const series = showNet ? net : buckets;

  return (
    <View style={styles.section}>
      <OverviewCard
        overview={overview}
        actions={
          <>
            <IconButton onPress={() => setShowNet((current) => !current)} variant="surface">
              {showNet ? (
                <ArrowsLeftRight size={theme.iconSize.md} color={theme.colors.icon} />
              ) : (
                <Wallet size={theme.iconSize.md} color={theme.colors.icon} />
              )}
            </IconButton>
            <IconButton
              onPress={() => setShowCumulative((current) => !current)}
              variant="surface"
            >
              {showCumulative ? (
                <Minus size={theme.iconSize.md} color={theme.colors.icon} />
              ) : (
                <ChartLine size={theme.iconSize.md} color={theme.colors.icon} />
              )}
            </IconButton>
          </>
        }
      />

      <BucketBarChart buckets={series} selected={selectedBucket} onSelect={onSelectBucket} />
      <SeriesLegend
        primaryLabel={showNet ? "Gained" : "Income"}
        secondaryLabel={showNet ? "Lost" : "Expenses"}
      />

      {showCumulative ? (
        <ChartReveal signature={`cumulative-${series.length}`}>
          <LineChart
            series={[
              {
                key: "cumulative",
                label: "Cumulative balance",
                emphasis: "primary",
                points: series.map((bucket, index) => ({
                  label: bucket.key,
                  value: cumulative[index] ?? 0,
                })),
              },
            ]}
          />
        </ChartReveal>
      ) : null}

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
            openDrillBalance({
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
                  amountLabel: totalLabel(visible, context),
                  onPress: () => openNestedStatistics(periodFrom, periodTo, rangeLabel),
                }
              : undefined
          }
        />
      )}
    </View>
  );
}
