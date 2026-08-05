import { useCallback, useMemo, useState } from "react";

import { getMainCurrency, getRates } from "@/db/repositories/currencies";
import { getWalletFilter, setWalletFilter } from "@/db/repositories/preferences";
import {
  getAllWallets,
  reorderWallets,
  setPredefinedWallet,
  sortWallets,
  type Wallet,
  type WalletSortOption,
} from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useSeedOnChange } from "@/hooks/useSeededState";
import { useFormatSettings, usePreference, usePreferencesStore } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

import { buildTotals, toListItems } from "./walletViewModels";

/** Persisted as an index; the order is the reference application's. */
export const SORT_OPTIONS: readonly WalletSortOption[] = [
  "original",
  "byName",
  "byAmountAsc",
  "byAmountDesc",
];

type TabData = {
  wallets: Wallet[];
  filterIds: number[];
  mainCurrency: string | null;
  rates: Record<string, number>;
};

const EMPTY: TabData = { wallets: [], filterIds: [], mainCurrency: null, rates: {} };

async function loadTab(profileId: number): Promise<TabData> {
  const [wallets, filterIds, mainCurrency, rates] = await Promise.all([
    getAllWallets(profileId, { includeArchived: true }),
    getWalletFilter("wallets", profileId),
    getMainCurrency(),
    getRates(),
  ]);
  return { wallets, filterIds, mainCurrency, rates };
}

/**
 * Everything the wallets tab shows and does.
 *
 * The archived view, the drag-reorder mode and the expanded breakdown are the
 * three modes the screen can be in; each suppresses part of the chrome, which
 * is why they live here rather than in the screen.
 */
export function useWalletsTab() {
  const profileId = useActiveProfileId();
  const settings = useFormatSettings();
  const storedSortIndex = usePreference("walletListSortOption");
  const setPreference = usePreferencesStore((state) => state.set);

  const { data, loading } = useDbQuery(
    () => (profileId === null ? Promise.resolve(EMPTY) : loadTab(profileId)),
    ["wallets", "records", "preferences", "currencies", "profiles"],
    [profileId],
  );
  const tab = data ?? EMPTY;

  const [sortOption, setSortOption] = useState<WalletSortOption>(
    () => SORT_OPTIONS[storedSortIndex] ?? "original",
  );
  const [showArchived, setShowArchived] = useState(false);
  const [reorderMode, setReorderMode] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  // The stored default seeds the session's choice once preferences hydrate.
  useSeedOnChange(storedSortIndex, (index) =>
    setSortOption(SORT_OPTIONS[index] ?? "original"),
  );

  const filterIds = tab.filterIds;
  const active = useMemo(
    () => tab.wallets.filter((wallet) => !wallet.isArchived),
    [tab.wallets],
  );

  /** The wallets the total is computed over: the filter, else every active one. */
  const displayWallets = useMemo(() => {
    if (filterIds.length === 0) return active;
    const ids = new Set(filterIds);
    return active.filter((wallet) => ids.has(wallet.id));
  }, [active, filterIds]);

  const visibleWallets = useMemo(() => {
    const base = showArchived
      ? tab.wallets.filter((wallet) => wallet.isArchived)
      : displayWallets;
    // The archived view hides the sort button but still honours the chosen
    // option — the reference sorts both lists with the same comparator.
    return sortWallets(base, sortOption);
  }, [displayWallets, showArchived, sortOption, tab.wallets]);

  const items = useMemo(() => toListItems(visibleWallets, settings), [visibleWallets, settings]);

  const totals = useMemo(
    () =>
      buildTotals(
        displayWallets,
        filterIds.length > 0,
        tab.mainCurrency,
        tab.rates,
        settings,
      ),
    [displayWallets, filterIds.length, tab.mainCurrency, tab.rates, settings],
  );

  const applySort = useCallback(
    async (option: WalletSortOption, makeDefault: boolean) => {
      setSortOption(option);
      setReorderMode(option === "original");
      if (makeDefault) {
        await setPreference("walletListSortOption", SORT_OPTIONS.indexOf(option));
      }
    },
    [setPreference],
  );

  const clearFilter = useCallback(async () => {
    if (profileId === null) return;
    await setWalletFilter("wallets", profileId, []);
  }, [profileId]);

  const confirmOrder = useCallback(async (orderedIds: readonly number[]) => {
    await reorderWallets(orderedIds);
    setReorderMode(false);
  }, []);

  return {
    loading,
    items,
    totals,
    hasFilter: filterIds.length > 0,
    breakdownOpen,
    toggleBreakdown: () => setBreakdownOpen((open) => !open),
    showArchived,
    openArchived: () => {
      setShowArchived(true);
      setReorderMode(false);
      setBreakdownOpen(false);
    },
    closeArchived: () => setShowArchived(false),
    sortOption,
    applySort,
    reorderMode,
    cancelReorder: () => setReorderMode(false),
    confirmOrder,
    clearFilter,
    setPredefined: setPredefinedWallet,
  };
}
