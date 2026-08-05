import { useMemo } from "react";

import type { Record as DomainRecord } from "@/db/repositories/records";
import { buildRateTable } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { applyWalletFilter, filterRecords } from "@/lib/recordFilters";
import { useFormatSettings, usePreference } from "@/store/preferences";
import { useActiveProfileId, useSessionStore } from "@/store/session";

import type { CategoryFilterOption, DayGroupView, SummaryView, WalletOption } from "../types";
import { buildDayGroups, buildSummary, type ViewContext } from "../viewModel";
import { useOverviewRecords } from "./useOverviewRecords";
import { useRecordsData } from "./useRecordsData";
import { useRecordsFilters, type RecordsFilters } from "./useRecordsFilters";
import { useRecordsInterval, type RecordsInterval } from "./useRecordsInterval";
import { useRecordsSelection, type RecordsSelection } from "./useRecordsSelection";

export type RecordsScreenModel = {
  profileName: string;
  simplifyAppBar: boolean;
  loading: boolean;
  period: RecordsInterval;
  filters: RecordsFilters;
  selection: RecordsSelection;
  dayGroups: DayGroupView[];
  summary: SummaryView;
  /** Ids "Select all" may pick — projections have no row to act on. */
  selectableIds: number[];
  categoryOptions: CategoryFilterOption[];
  tagOptions: string[];
  walletOptions: WalletOption[];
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
 * The database is read once per interval; search, filters and the wallet
 * selection are applied in memory afterwards, so typing never hits SQLite.
 */
export function useRecordsScreen(): RecordsScreenModel {
  const settings = useFormatSettings();
  const profileId = useActiveProfileId();
  const profileName = useSessionStore((state) => state.activeProfileName);

  const simplifyAppBar = usePreference("simplifyHomeAppBar");
  const showFuture = usePreference("showFutureRecords");
  const noteRows = usePreference("recordNoteVisibleRows");
  const showTags = usePreference("visualiseTagsInMainPage");
  const showWallet = usePreference("showWalletInRecordList");
  const colorize = usePreference("colorizeAmounts");

  const period = useRecordsInterval();
  const filters = useRecordsFilters();
  const selection = useRecordsSelection();
  const { data, loading } = useRecordsData(profileId, period.interval, showFuture);
  const overviewRecords = useOverviewRecords(profileId, showFuture);

  const walletNames = useMemo(
    () => Object.fromEntries(data.wallets.map((wallet) => [wallet.id, wallet.name])),
    [data.wallets],
  );

  const context = useMemo<ViewContext>(
    () => ({
      settings,
      rates: buildRateTable(data.ratesByCode, settings.mainCurrency),
      currencyByWallet: data.currencyByWallet,
      walletNames,
      noteRows,
      showTags,
      showWallet,
      colorize,
    }),
    [
      settings,
      data.ratesByCode,
      data.currencyByWallet,
      walletNames,
      noteRows,
      showTags,
      showWallet,
      colorize,
    ],
  );

  const visible = useMemo(() => {
    const matched = filterRecords(data.records, {
      query: filters.query,
      categories: filters.filters.categories,
      tags: filters.filters.tags,
      tagOrLogic: filters.filters.tagOrLogic,
      categoryTagOrLogic: filters.filters.categoryTagOrLogic,
    });
    return applyWalletFilter(matched, filters.walletIds);
  }, [data.records, filters.query, filters.filters, filters.walletIds]);

  const selectedWallets = useMemo(
    () =>
      filters.walletIds.length === 0
        ? data.wallets
        : data.wallets.filter((wallet) => filters.walletIds.includes(wallet.id)),
    [data.wallets, filters.walletIds],
  );

  const walletLabel =
    filters.walletIds.length === 0
      ? "All accounts"
      : selectedWallets.length === 1
        ? selectedWallets[0].name
        : `${selectedWallets.length} wallets`;

  const dayGroups = useMemo(() => buildDayGroups(visible, context), [visible, context]);
  const summary = useMemo(
    () => buildSummary(overviewRecords ?? visible, selectedWallets, walletLabel, context),
    [overviewRecords, visible, selectedWallets, walletLabel, context],
  );
  const selectableIds = useMemo(
    () => visible.filter((record) => !record.isFutureRecord).map((record) => record.id),
    [visible],
  );
  const categoryOptions = useMemo(() => categoriesOf(data.records), [data.records]);
  const tagOptions = useMemo(() => tagsOf(data.records), [data.records]);
  const walletOptions = useMemo<WalletOption[]>(
    () =>
      data.wallets.map((wallet) => ({
        id: wallet.id,
        name: wallet.name,
        balanceLabel: formatCurrency(wallet.balance, wallet.currency, settings),
      })),
    [data.wallets, settings],
  );

  return {
    profileName: profileName ?? "",
    simplifyAppBar,
    loading,
    period,
    filters,
    selection,
    dayGroups,
    summary,
    selectableIds,
    categoryOptions,
    tagOptions,
    walletOptions,
  };
}
