import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";

import type { IconName } from "@/components/ui/icons";
import { getEnabledCurrencies } from "@/db/repositories/currencies";
import {
  addWallet,
  archiveWallet,
  deleteWalletAndRecords,
  DefaultWalletDeleteError,
  getDefaultWallet,
  getWalletById,
  moveRecordsToWallet,
  updateWallet,
} from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import { formatAmount, parseAmount } from "@/lib/format";
import { useFormatSettings, usePreference } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

import { confirm, notify } from "./confirm";
import { useCurrencyPickerBus } from "./currencyPickerBus";
import { currencyRowLabel } from "./walletFormLabels";

async function loadEditor(id: number | null) {
  const [wallet, currencies] = await Promise.all([
    id === null ? Promise.resolve(null) : getWalletById(id),
    getEnabledCurrencies(),
  ]);
  return { wallet, currencies };
}

/**
 * The wallet form.
 *
 * The Balance field shows the COMPUTED balance, and the repository solves
 * backwards for the hidden correction term on save, so typing a figure never
 * touches a record.
 */
export function useWalletEditor(rawId?: string) {
  const walletId = rawId ? Number(rawId) : null;
  const profileId = useActiveProfileId();
  const settings = useFormatSettings();
  const defaultCurrency = usePreference("defaultCurrency");

  const { data, loading } = useDbQuery(
    () => loadEditor(walletId),
    ["wallets", "records", "currencies"],
    [walletId],
  );
  const wallet = data?.wallet ?? null;

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState(false);
  const [balanceText, setBalanceText] = useState("");
  const [icon, setIcon] = useState<IconName>("wallet");
  const [currency, setCurrency] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Seed the form once: later refetches must not overwrite what is being typed.
  if (!hydrated && !loading) {
    setHydrated(true);
    if (wallet) {
      setName(wallet.name);
      setIcon(wallet.icon);
      setCurrency(wallet.currency);
      setBalanceText(formatAmount(wallet.balance, settings));
    } else if (walletId === null) {
      setCurrency(defaultCurrency === "" ? null : defaultCurrency);
    }
  }

  // The picker publishes its choice on a store rather than through navigation,
  // so the editor listens for it. Changing an existing wallet's currency leaves
  // historical amounts alone, which the user has to acknowledge first.
  useEffect(
    () =>
      useCurrencyPickerBus.subscribe((state, previous) => {
        const picked = state.picked;
        if (picked === undefined || picked === previous.picked) return;
        const next = picked === "" ? null : picked;
        useCurrencyPickerBus.getState().consume();
        if (wallet && wallet.currency !== next) {
          void confirm(
            "Change currency",
            "Changing the currency does not convert existing record amounts. Are you sure?",
            "Change",
          ).then((ok) => {
            if (ok) setCurrency(next);
          });
          return;
        }
        setCurrency(next);
      }),
    [wallet],
  );

  const save = useCallback(async () => {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setNameError(true);
      return;
    }
    const balance = parseAmount(balanceText, settings) ?? 0;
    if (wallet) {
      await updateWallet(wallet.id, { name: trimmed, icon, currency, balance });
    } else if (profileId !== null) {
      await addWallet({ name: trimmed, icon, currency, balance }, profileId);
    }
    router.back();
  }, [balanceText, currency, icon, name, profileId, settings, wallet]);

  const toggleArchive = useCallback(async () => {
    if (!wallet) return;
    const archiving = !wallet.isArchived;
    const ok = await confirm(
      archiving ? "Archive wallet" : "Unarchive wallet",
      archiving
        ? "Do you really want to archive this wallet?"
        : "Do you really want to unarchive this wallet?",
    );
    if (!ok) return;
    await archiveWallet(wallet.id, archiving);
    router.back();
  }, [wallet]);

  const removeWallet = useCallback(async () => {
    if (!wallet) return;
    try {
      await deleteWalletAndRecords(wallet.id);
      router.back();
    } catch (error) {
      if (error instanceof DefaultWalletDeleteError) {
        notify(
          "Cannot delete",
          "This is the default wallet — new records fall back to it, so it cannot be deleted.",
        );
        return;
      }
      throw error;
    }
  }, [wallet]);

  const deleteKeepingRecords = useCallback(async () => {
    if (!wallet) return;
    const fallback = await getDefaultWallet();
    if (fallback && fallback.id !== wallet.id) {
      await moveRecordsToWallet(wallet.id, fallback.id);
    }
    await removeWallet();
  }, [removeWallet, wallet]);

  return {
    loading,
    wallet,
    isEditing: walletId !== null,
    name,
    nameError,
    setName: (value: string) => {
      setNameError(false);
      setName(value);
    },
    balanceText,
    setBalanceText,
    icon,
    setIcon,
    currency,
    currencyLabel: currencyRowLabel(currency, data?.currencies ?? []),
    save,
    toggleArchive,
    deleteAllRecords: removeWallet,
    deleteKeepingRecords,
  };
}
