import { useMemo } from "react";

import type { Record as DomainRecord } from "@/db/repositories/records";
import { filterRecords } from "@/lib/recordFilters";
import { useFormatSettings, usePreference } from "@/store/preferences";

import type { CategoryFilterOption, DayGroupView, SummaryView } from "../types";
import { buildDayGroups, buildSummary, type ViewContext } from "../viewModel";
import { useOverviewRecords } from "./useOverviewRecords";
import { useRecordsData } from "./useRecordsData";
import { useRecordsFilters, type RecordsFilters } from "./useRecordsFilters";
import { useRecordsInterval, type RecordsInterval } from "./useRecordsInterval";
import { useRecordsSelection, type RecordsSelection } from "./useRecordsSelection";

export type RecordsScreenModel = {
  simplifyAppBar: boolean;
  loading: boolean;
  /** Set when the period's records could not be read at all. */
  error: Error | null;
  retry: () => void;
  period: RecordsInterval;
  filters: RecordsFilters;
  selection: RecordsSelection;
  dayGroups: DayGroupView[];
  summary: SummaryView;
  /**
   * The filtered records as domain models, for the one consumer that needs the
   * values rather than the view: CSV export, which writes stored numbers and
   * must never write what a screen happened to format.
   */
  visibleRecords: DomainRecord[];
  /** Ids "Select all" may pick — projections have no row to act on. */
  selectableIds: number[];
  categoryOptions: CategoryFilterOption[];
  tagOptions: string[];
};

/** Distinct categories present in the loaded records, as the reference lists them. */
function categoriesOf(records: readonly DomainRecord[]): CategoryFilterOption[] {
  const seen = new Map<string, CategoryFilterOption>();
  for (const record of records) {
    if (!record.category) continue;
    const key = `${record.category.kind}:${record.category.name}`;
    if (!seen.has(key)) {
      seen.set(key, {
        key,
        label: record.category.name,
        name: record.category.name,
        kind: record.category.kind,
      });
    }
  }
  return [...seen.values()];
}

function tagsOf(records: readonly DomainRecord[]): string[] {
  const seen = new Set<string>();
  for (const record of records) for (const tag of record.tags) seen.add(tag);
  return [...seen];
}

/**
 * The whole home tab in one model: the visible period, the filters, select
 * mode, and the pre-formatted day groups and totals the screen renders.
 *
 * The database is read once per interval; search and filters are applied in
 * memory afterwards, so typing never hits SQLite.
 */
export function useRecordsScreen(): RecordsScreenModel {
  const settings = useFormatSettings();

  const simplifyAppBar = usePreference("simplifyHomeAppBar");
  const showFuture = usePreference("showFutureRecords");
  const noteRows = usePreference("recordNoteVisibleRows");
  const showTags = usePreference("visualiseTagsInMainPage");
  const colorize = usePreference("colorizeAmounts");

  const period = useRecordsInterval();
  const filters = useRecordsFilters();
  const selection = useRecordsSelection();
  const { data, loading, error, retry } = useRecordsData(period.interval, showFuture);
  const overviewRecords = useOverviewRecords(showFuture);

  const context = useMemo<ViewContext>(
    () => ({ settings, noteRows, showTags, colorize }),
    [settings, noteRows, showTags, colorize],
  );

  const visible = useMemo(
    () =>
      filterRecords(data.records, {
        query: filters.query,
        categories: filters.filters.categories,
        tags: filters.filters.tags,
        tagOrLogic: filters.filters.tagOrLogic,
        categoryTagOrLogic: filters.filters.categoryTagOrLogic,
      }),
    [data.records, filters.query, filters.filters],
  );

  const dayGroups = useMemo(() => buildDayGroups(visible, context), [visible, context]);
  const summary = useMemo(
    () => buildSummary(overviewRecords ?? visible, context),
    [overviewRecords, visible, context],
  );
  const selectableIds = useMemo(
    () => visible.filter((record) => !record.isFutureRecord).map((record) => record.id),
    [visible],
  );
  const categoryOptions = useMemo(() => categoriesOf(data.records), [data.records]);
  const tagOptions = useMemo(() => tagsOf(data.records), [data.records]);

  return {
    simplifyAppBar,
    loading,
    error,
    retry,
    period,
    filters,
    selection,
    dayGroups,
    summary,
    visibleRecords: visible,
    selectableIds,
    categoryOptions,
    tagOptions,
  };
}
