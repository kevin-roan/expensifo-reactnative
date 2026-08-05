import { useCallback, useMemo, useState } from "react";
import { router } from "expo-router";

import { getWalletFilter, setWalletFilter } from "@/db/repositories/preferences";
import {
  deleteWalletAndRecords,
  DefaultWalletDeleteError,
  getAllWallets,
  moveRecordsToWallet,
  sortWallets,
  type Wallet,
} from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useFormatSettings, usePreference } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

import { notify } from "./confirm";
import { SORT_OPTIONS } from "./useWalletsTab";
import { balanceLabel } from "./walletViewModels";

type PickerData = { wallets: Wallet[]; filterIds: number[] };
const EMPTY: PickerData = { wallets: [], filterIds: [] };

async function loadPicker(profileId: number): Promise<PickerData> {
  const [wallets, filterIds] = await Promise.all([
    getAllWallets(profileId),
    getWalletFilter("wallets", profileId),
  ]);
  return { wallets, filterIds };
}

/**
 * The wallet picker in both of its jobs: choosing the tab's filter, and
 * choosing where a deleted wallet's records should land.
 */
export function useWalletPicker(purpose: "filter" | "move", excludeId: number | null) {
  const profileId = useActiveProfileId();
  const settings = useFormatSettings();
  const sortIndex = usePreference("walletListSortOption");

  const { data, loading } = useDbQuery(
    () => (profileId === null ? Promise.resolve(EMPTY) : loadPicker(profileId)),
    ["wallets", "records", "preferences", "profiles"],
    [profileId],
  );
  const source = data ?? EMPTY;

  const wallets = useMemo(() => {
    const visible = source.wallets.filter((wallet) => wallet.id !== excludeId);
    return sortWallets(visible, SORT_OPTIONS[sortIndex] ?? "original");
  }, [excludeId, sortIndex, source.wallets]);

  const items = useMemo(
    () =>
      wallets.map((wallet) => ({
        id: wallet.id,
        name: wallet.name,
        icon: wallet.icon,
        iconEmoji: wallet.iconEmoji,
        balanceLabel: balanceLabel(wallet.balance, wallet.currency, settings),
        isPredefined: wallet.isPredefined,
        isArchived: wallet.isArchived,
      })),
    [settings, wallets],
  );

  const [selected, setSelected] = useState<number[]>([]);
  const [seeded, setSeeded] = useState(false);

  // The stored filter seeds the selection once, when the wallets have loaded;
  // an empty stored filter means "every wallet", so every box starts ticked.
  if (!seeded && !loading && purpose === "filter") {
    setSeeded(true);
    setSelected(source.filterIds.length > 0 ? source.filterIds : wallets.map((w) => w.id));
  }

  const toggle = useCallback((id: number) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }, []);

  const allSelected = wallets.length > 0 && selected.length === wallets.length;

  const toggleAll = useCallback(() => {
    setSelected(allSelected ? [] : wallets.map((wallet) => wallet.id));
  }, [allSelected, wallets]);

  /** Selecting every wallet is stored as "no filter", as the reference does. */
  const applyFilter = useCallback(async () => {
    if (profileId === null) return;
    const ids = allSelected ? [] : selected;
    await setWalletFilter("wallets", profileId, ids);
    router.back();
  }, [allSelected, profileId, selected]);

  const moveRecordsAndDelete = useCallback(
    async (targetId: number) => {
      if (excludeId === null) return;
      await moveRecordsToWallet(excludeId, targetId);
      try {
        await deleteWalletAndRecords(excludeId);
      } catch (error) {
        if (!(error instanceof DefaultWalletDeleteError)) throw error;
        notify(
          "Cannot delete",
          "This is the default wallet — new records fall back to it, so it cannot be deleted.",
        );
      }
      router.replace("/(tabs)/wallets");
    },
    [excludeId],
  );

  return {
    loading,
    items,
    selected,
    allSelected,
    toggle,
    toggleAll,
    applyFilter,
    moveRecordsAndDelete,
  };
}
