import { useMemo, useState } from "react";
import { View } from "react-native";
import { ArrowsLeftRight, ChartLine, Minus, Wallet } from "phosphor-react-native";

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
import { openDrillRecords, openNestedStatistics, openRecord } from "../navigation";
import type { GroupBy } from "../types";
import { buildCategoryRows, buildTagRows } from "../breakdown";
import { buildOverview, totalLabel, type StatsContext } from "../viewModel";
import { BreakdownCard } from "./BreakdownCard";
import { BreakdownSections, type BreakdownSection } from "./BreakdownSections";
import { BucketBarChart } from "./BucketBarChart";
import { ChartBlock } from "./ChartBlock";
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

  // The reference feeds the selection-filtered records into the overview but
  // keeps the WHOLE period as denominator, so a selected bar narrows the
  // figure without changing what "a month" means.
  const overview = useMemo(
    () => buildOverview(visible, method, from, to, context, true),
    [visible, method, from, to, context],
  );
  const sections = useMemo<BreakdownSection[]>(() => {
    const incomeRecords = visible.filter((record) => record.category?.kind === "income");
    const expenseRecords = visible.filter((record) => record.category?.kind === "expense");
    return [
      {
        key: "income",
        title: "Income",
        totalLabel: totalLabel(incomeRecords, context, true),
        rows: buildCategoryRows(incomeRecords, context),
      },
      {
        key: "expense",
        title: "Expenses",
        totalLabel: totalLabel(expenseRecords, context, true),
        rows: buildCategoryRows(expenseRecords, context),
      },
    ];
  }, [visible, context]);
  const tagRows = useMemo(() => buildTagRows(visible, context), [visible, context]);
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

  const drillRow = (row: (typeof tagRows)[number]) =>
    openDrillRecords({
      name: row.name,
      kind: isTagGroup ? "tag" : "category",
      categoryKind: row.categoryKind,
      from: periodFrom,
      to: periodTo,
      title: `${rangeLabel}: ${row.label}`,
    });

  const viewAll = selectedBucket
    ? {
        label: isTagGroup ? "All tags" : "All categories",
        amountLabel: totalLabel(visible, context),
        onPress: () => openNestedStatistics(periodFrom, periodTo, rangeLabel),
      }
    : undefined;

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

      <ChartBlock
        legend={
          <SeriesLegend
            primaryLabel={showNet ? "Gained" : "Income"}
            secondaryLabel={showNet ? "Lost" : "Expenses"}
          />
        }
      >
        {/* The cumulative balance rides on the bars as an overlaid line — the
            reference's combo chart — never as a second chart below them. */}
        <BucketBarChart
          buckets={series}
          selected={selectedBucket}
          onSelect={onSelectBucket}
          overlayValues={showCumulative ? cumulative : undefined}
        />
      </ChartBlock>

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
        ) : isTagGroup ? (
          <BreakdownCard
            rows={tagRows}
            emptyTitle="No tags found"
            onSelectRow={drillRow}
            viewAll={viewAll}
          />
        ) : (
          <BreakdownSections
            sections={sections}
            emptyTitle="No entries found"
            onSelectRow={drillRow}
            viewAll={viewAll}
          />
        )}
      </View>
    </View>
  );
}
