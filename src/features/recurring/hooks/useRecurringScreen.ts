import { useCallback, useMemo } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";

import { getRates } from "@/db/repositories/currencies";
import {
  deletePattern,
  getPatterns,
  type RecurringPattern,
} from "@/db/repositories/recurring";
import { getWalletCurrencyMap } from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import { buildRateTable, type RateTable } from "@/lib/currency";
import { useFormatSettings } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

import { buildPatternGroups, type RecurringRowModel } from "../utils/patternGroups";

type PatternsPayload = {
  patterns: RecurringPattern[];
  walletCurrencies: Record<number, string | null>;
  ratesByCode: Record<string, number>;
};

const EMPTY_PAYLOAD: PatternsPayload = {
  patterns: [],
  walletCurrencies: {},
  ratesByCode: {},
};

/**
 * The recurrent-records page: every pattern of the active profile, grouped by
 * period, plus the delete that keeps history.
 *
 * Wallets and currencies are read alongside the patterns because both the row
 * amounts and the group totals depend on them, so all three topics have to be
 * able to refresh the screen.
 */
export function useRecurringScreen() {
  const profileId = useActiveProfileId();
  const settings = useFormatSettings();

  const query = useDbQuery<PatternsPayload>(
    async () => {
      if (profileId === null) return EMPTY_PAYLOAD;
      const [patterns, walletCurrencies, ratesByCode] = await Promise.all([
        getPatterns(profileId),
        getWalletCurrencyMap(profileId),
        getRates(),
      ]);
      return { patterns, walletCurrencies, ratesByCode };
    },
    ["recurring", "wallets", "currencies"],
    [profileId],
  );

  const payload = query.data ?? EMPTY_PAYLOAD;

  const rates = useMemo<RateTable>(
    () => buildRateTable(payload.ratesByCode, settings.mainCurrency),
    [payload.ratesByCode, settings.mainCurrency],
  );

  const groups = useMemo(
    () =>
      buildPatternGroups({
        patterns: payload.patterns,
        walletCurrencies: payload.walletCurrencies,
        settings,
        rates,
      }),
    [payload.patterns, payload.walletCurrencies, rates, settings],
  );

  /**
   * The editor is reached by the pattern's own id, with `patternId` alongside
   * it so the editor can tell a pattern apart from a record without having to
   * guess from the id's shape.
   */
  const openPattern = useCallback((id: string) => {
    router.push({ pathname: "/record/[id]", params: { id, patternId: id } });
  }, []);

  const confirmDelete = useCallback((row: RecurringRowModel) => {
    Alert.alert(
      "Delete recurrent record",
      `"${row.title}" will stop repeating. Records it has already created are kept; only the ones still to come are removed.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void deletePattern(row.id);
          },
        },
      ],
    );
  }, []);

  return {
    groups,
    loading: query.loading,
    openPattern,
    confirmDelete,
  };
}
