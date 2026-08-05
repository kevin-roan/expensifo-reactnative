import { useEffect } from "react";

import { getMainCurrency, getRates } from "@/db/repositories/currencies";
import {
  getAllWallets,
  getWalletById,
  getWalletForNewRecord,
  type Wallet,
} from "@/db/repositories/wallets";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useActiveProfileId } from "@/store/session";

import type { RecordDraft } from "../types";

export type RecordWallets = {
  /** Active wallets of the profile — what the pickers offer. */
  wallets: Wallet[];
  /** The source wallet, resolved even when archived or from another profile. */
  source: Wallet | null;
  destination: Wallet | null;
  /** A transfer is only on the table for an expense with somewhere to go. */
  canTransfer: boolean;
  rates: Record<string, number>;
  mainCurrency: string | null;
};

const NO_WALLETS: Wallet[] = [];

/**
 * The wallet half of the editor: the pickable list, the two selected wallets
 * and the currency context a cross-currency transfer needs.
 *
 * A draft that has not chosen a wallet is given one — the pinned wallet, the
 * only active wallet, or the system default, in that order.
 */
export function useRecordWallets(
  draft: RecordDraft,
  patch: (changes: Partial<RecordDraft>) => void,
  ready: boolean,
): RecordWallets {
  const profileId = useActiveProfileId();

  const { data: wallets } = useDbQuery(
    () => (profileId === null ? Promise.resolve(NO_WALLETS) : getAllWallets(profileId)),
    ["wallets"],
    [profileId],
  );

  const { data: source } = useDbQuery(
    () => (draft.walletId === null ? Promise.resolve(null) : getWalletById(draft.walletId)),
    ["wallets"],
    [draft.walletId],
  );

  const { data: destination } = useDbQuery(
    () =>
      draft.destinationWalletId === null
        ? Promise.resolve(null)
        : getWalletById(draft.destinationWalletId),
    ["wallets"],
    [draft.destinationWalletId],
  );

  const { data: rates } = useDbQuery(getRates, ["currencies"], []);
  const { data: mainCurrency } = useDbQuery(getMainCurrency, ["currencies", "preferences"], []);

  useEffect(() => {
    if (!ready || profileId === null || draft.walletId !== null) return;
    let cancelled = false;
    getWalletForNewRecord(profileId).then((wallet) => {
      if (!cancelled && wallet) patch({ walletId: wallet.id });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, profileId, draft.walletId]);

  const list = wallets ?? NO_WALLETS;

  return {
    wallets: list,
    source: source ?? null,
    destination: destination ?? null,
    canTransfer: draft.category?.kind === "expense" && list.length > 1,
    rates: rates ?? {},
    mainCurrency: mainCurrency ?? null,
  };
}
