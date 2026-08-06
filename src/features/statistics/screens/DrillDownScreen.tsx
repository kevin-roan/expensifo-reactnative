import { useMemo, useState } from "react";
import { router } from "expo-router";

import { AppText, Screen, ScreenHeader } from "@/components/ui";
import type { CategoryKind } from "@/db/enums";
import { aggregationMethodForRange } from "@/lib/statistics";
import { useThemedStyles } from "@/theme";

import { BalanceTabBody } from "../components/BalanceTabBody";
import { StatisticsTabBody } from "../components/StatisticsTabBody";
import { useStatisticsData } from "../hooks/useStatisticsData";
import { bucketLabel } from "../viewModel";
import { createStyles } from "./StatisticsScreen.styles";

export type DrillDownScreenProps = {
  /** Category name or tag text. */
  name: string;
  target: "category" | "tag";
  categoryKind: CategoryKind | null;
  from: Date;
  to: Date;
  title: string;
  /** The records view, or the balance view reached from the balance tab. */
  mode: "records" | "balance";
};

/**
 * The drill-down for one category or tag — the reference's
 * `CategoryTagRecordsPage` and `CategoryTagBalancePage`. Both open on the
 * Records grouping and hide the grouping the drill-down is already scoped by.
 */
export function DrillDownScreen({
  name,
  target,
  categoryKind,
  from,
  to,
  title,
  mode,
}: DrillDownScreenProps) {
  const styles = useThemedStyles(createStyles);
  const { records, context, loading } = useStatisticsData(from, to);
  const method = useMemo(() => aggregationMethodForRange(from, to), [from, to]);
  const [selectedBucket, setSelectedBucket] = useState<Date | null>(null);

  const scoped = useMemo(
    () =>
      records.filter((record) =>
        target === "tag"
          ? record.tags.includes(name)
          : record.category?.name === name &&
            (categoryKind === null || record.category?.kind === categoryKind),
      ),
    [records, target, name, categoryKind],
  );

  const headerTitle = selectedBucket
    ? `${title} - ${bucketLabel(selectedBucket, method, context.settings)}`
    : title;

  const shared = {
    records: scoped,
    from,
    to,
    method,
    context,
    selectedBucket,
    onSelectBucket: setSelectedBucket,
    initialGroupBy: "records" as const,
    hideCategories: target === "category",
    hideTags: target === "tag",
  };

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader title={headerTitle} onBack={() => router.back()} />

      {loading ? (
        <AppText variant="body" color="textSecondary" align="center" style={styles.loading}>
          Loading…
        </AppText>
      ) : mode === "balance" ? (
        <BalanceTabBody {...shared} />
      ) : (
        <StatisticsTabBody
          {...shared}
          direction={
            categoryKind === null ? "neutral" : categoryKind === "income" ? "income" : "expense"
          }
        />
      )}
    </Screen>
  );
}
