import { useMemo, useState } from "react";
import { router } from "expo-router";

import { AppText, Screen, ScreenHeader, SegmentedControl } from "@/components/ui";
import { formatDateRange } from "@/lib/format";
import { aggregationMethodForRange } from "@/lib/statistics";
import { useThemedStyles } from "@/theme";

import { BalanceTabBody } from "../components/BalanceTabBody";
import { StatisticsTabBody } from "../components/StatisticsTabBody";
import { useStatisticsData } from "../hooks/useStatisticsData";
import type { StatisticsTab } from "../types";
import { bucketLabel } from "../viewModel";
import { createStyles } from "./StatisticsScreen.styles";

const TABS = [
  { key: "expenses", label: "EXPENSES" },
  { key: "income", label: "INCOME" },
  { key: "balance", label: "BALANCE" },
];

type StatisticsScreenProps = {
  from: Date;
  to: Date;
  /** Set when this is a nested view scoped to a bucket. */
  title?: string;
};

/**
 * The statistics screen: EXPENSES, INCOME and BALANCE, exactly the reference's
 * three tabs. Transfers are already gone — {@link useStatisticsData} drops them
 * at the entry point — and switching tabs clears the bucket selection.
 */
export function StatisticsScreen({ from, to, title }: StatisticsScreenProps) {
  const styles = useThemedStyles(createStyles);
  const { records, context, loading } = useStatisticsData(from, to);
  const method = useMemo(() => aggregationMethodForRange(from, to), [from, to]);

  const [tab, setTab] = useState<StatisticsTab>("expenses");
  const [selectedBucket, setSelectedBucket] = useState<Date | null>(null);

  const { expenses, income } = useMemo(() => {
    const isIncome = (record: (typeof records)[number]) =>
      record.category ? record.category.kind === "income" : record.value >= 0;
    return {
      expenses: records.filter((record) => !isIncome(record)),
      income: records.filter(isIncome),
    };
  }, [records]);

  const periodLabel = title ?? formatDateRange(from, to, context.settings);
  const headerTitle = selectedBucket
    ? bucketLabel(selectedBucket, method, context.settings)
    : periodLabel;

  const changeTab = (key: string) => {
    setTab(key as StatisticsTab);
    setSelectedBucket(null);
  };

  const shared = {
    from,
    to,
    method,
    context,
    selectedBucket,
    onSelectBucket: setSelectedBucket,
  };

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader title={headerTitle} subtitle="Statistics" onBack={() => router.back()} />

      <SegmentedControl segments={TABS} value={tab} onChange={changeTab} />

      {loading ? (
        <AppText variant="body" color="textSecondary" align="center" style={styles.loading}>
          Loading…
        </AppText>
      ) : tab === "balance" ? (
        <BalanceTabBody records={records} {...shared} />
      ) : (
        <StatisticsTabBody
          // Remounting on tab change gives each tab its own grouping and pie
          // selection, as the reference's per-tab widgets do.
          key={tab}
          records={tab === "income" ? income : expenses}
          direction={tab === "income" ? "income" : "expense"}
          {...shared}
        />
      )}
    </Screen>
  );
}
