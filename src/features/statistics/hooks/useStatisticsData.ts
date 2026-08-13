import { useMemo } from "react";

import { getRecordsInInterval, type Record as DomainRecord } from "@/db/repositories/records";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useFormatSettings } from "@/store/preferences";

import type { StatsContext } from "../viewModel";

const EMPTY_RECORDS: DomainRecord[] = [];

export type StatisticsData = {
  /** Every record in the period, TRANSFERS ALREADY REMOVED. */
  records: DomainRecord[];
  context: StatsContext;
  loading: boolean;
};

/** The formatting context every statistics screen shares. */
function useStatsContext(): StatsContext {
  const settings = useFormatSettings();
  return useMemo<StatsContext>(() => ({ settings }), [settings]);
}

/**
/** The records a statistics view works on. */
export function useStatisticsData(from: Date, to: Date): StatisticsData {
  const context = useStatsContext();

  const { data, loading } = useDbQuery(
    () => getRecordsInInterval(from, to),
    ["records", "categories", "tags"],
    [from.getTime(), to.getTime()],
  );

  const records = data ?? EMPTY_RECORDS;

  return { records, context, loading };
}
