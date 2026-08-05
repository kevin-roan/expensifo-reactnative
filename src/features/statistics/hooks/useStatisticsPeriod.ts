import { useMemo } from "react";
import { useLocalSearchParams } from "expo-router";

import type { CategoryKind } from "@/db/enums";
import { useRecordsInterval } from "@/features/records/hooks/useRecordsInterval";
import type { DateInterval } from "@/lib/format";

import type { DrillDownScreenProps } from "../screens/DrillDownScreen";

type PeriodParams = { from?: string; to?: string; title?: string };

function parseDate(value: string | undefined): Date | null {
  if (!value) return null;
  const time = Number(value);
  return Number.isFinite(time) ? new Date(time) : null;
}

/**
 * The period a statistics route covers: the one carried in the route params
 * when the screen was opened from a selected bucket, otherwise the same
 * interval the home list is showing.
 */
export function useStatisticsPeriod(): DateInterval & { title?: string } {
  const params = useLocalSearchParams<PeriodParams>();
  const { interval } = useRecordsInterval();

  return useMemo(() => {
    const from = parseDate(params.from);
    const to = parseDate(params.to);
    if (from && to) return { from, to, title: params.title };
    return { from: interval.from, to: interval.to };
  }, [params.from, params.to, params.title, interval]);
}

type DrillParams = PeriodParams & {
  id?: string;
  name?: string;
  kind?: string;
  categoryKind?: string;
};

/** The category or tag a drill-down route is scoped to. */
export function useDrillDownParams(
  mode: DrillDownScreenProps["mode"],
): DrillDownScreenProps {
  const params = useLocalSearchParams<DrillParams>();
  const { from, to } = useStatisticsPeriod();

  const name = params.id ?? params.name ?? "";
  const categoryKind =
    params.categoryKind === "income" || params.categoryKind === "expense"
      ? (params.categoryKind as CategoryKind)
      : null;

  return {
    name,
    target: params.kind === "tag" ? "tag" : "category",
    categoryKind,
    from,
    to,
    title: params.title ?? name,
    mode,
  };
}
