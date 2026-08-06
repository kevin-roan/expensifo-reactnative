/**
 * The first wallet the setup flow collects, and how it is persisted.
 *
 * Seeding already gives a fresh database one wallet — the default one records
 * fall back to — so the step EDITS that wallet when it is still untouched
 * rather than adding a second, empty one beside it. Any other shape (the user
 * already made wallets, or the seeded one has been used) inserts normally.
 */

import { useCallback, useState } from "react";

import type { IconName } from "@/components/ui/icons";
import { invalidateWithCascade } from "@/db/events";
import {
  addWallet,
  ensureDefaultWallet,
  ensurePredefinedWallet,
  getAllWallets,
  getDefaultWallet,
  updateWallet,
} from "@/db/repositories/wallets";
import { DEFAULT_WALLET_NAME } from "@/db/seed";
import { parseAmount } from "@/lib/format";
import { useFormatSettings } from "@/store/preferences";
import { useActiveProfileId } from "@/store/session";

export type WalletDraft = {
  name: string;
  setName: (value: string) => void;
  /** True once a save was attempted with a blank name. */
  nameError: boolean;
  icon: IconName;
  setIcon: (icon: IconName) => void;
  balanceText: string;
  setBalanceText: (value: string) => void;
  /** The name to show on the confirmation step, or null when nothing was made. */
  label: string | null;
  /** Persists the draft. Returns false when the name is missing. */
  commit: (currency: string | null) => Promise<boolean>;
};

export function useWalletDraft(): WalletDraft {
  const profileId = useActiveProfileId();
  const settings = useFormatSettings();

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState(false);
  const [icon, setIcon] = useState<IconName>("wallet");
  const [balanceText, setBalanceText] = useState("");
  const [saved, setSaved] = useState<string | null>(null);

  const commit = useCallback(
    async (currency: string | null): Promise<boolean> => {
      const trimmed = name.trim();
      if (trimmed.length === 0) {
        setNameError(true);
        return false;
      }
      if (profileId === null) return false;

      const balance = parseAmount(balanceText, settings) ?? 0;
      const input = { name: trimmed, icon, currency, balance };

      const existing = await getAllWallets(profileId);
      const seeded =
        existing.length === 1 &&
        existing[0].name === DEFAULT_WALLET_NAME &&
        existing[0].balance === 0
          ? existing[0]
          : null;

      if (seeded) {
        await updateWallet(seeded.id, input);
      } else {
        await addWallet(input, profileId);
      }

      // A brand new wallet carries neither flag, so the elections make sure new
      // records still have somewhere to land. `ensureDefaultWallet` re-elects
      // unconditionally and picks the lowest `sort_order` across EVERY profile,
      // and an inserted wallet lands at 0 — so it is only called when no wallet
      // holds the flag, or it would quietly take the system default away from
      // whichever wallet (possibly another profile's) already had it.
      if (!(await getDefaultWallet())) await ensureDefaultWallet();
      await ensurePredefinedWallet();
      // The repositories announce their own writes; saying it once more here
      // means the wallets tab is correct the instant onboarding ends.
      invalidateWithCascade("wallets");

      setSaved(trimmed);
      return true;
    },
    [balanceText, icon, name, profileId, settings],
  );

  return {
    name,
    setName: (value: string) => {
      setNameError(false);
      setName(value);
    },
    nameError,
    icon,
    setIcon,
    balanceText,
    setBalanceText,
    label: saved,
    commit,
  };
}
