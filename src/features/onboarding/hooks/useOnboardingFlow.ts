/**
 * The first-run flow: four steps, one screen, one piece of state.
 *
 * Steps are an index rather than four routes, so stepping back keeps every
 * draft the user has typed without a navigator restoring anything. Each step
 * persists as it is left — the currency through the same repository call the
 * settings picker uses, the wallet through the wallets repository — so nothing
 * is buffered until the end and nothing here is faked.
 *
 * Neither optional step can dead-end: skipping the wallet leaves the seeded
 * default in place, and skipping the currency still writes the locale default,
 * because an app with no main currency has no reference for any rate.
 */

import { useCallback, useMemo, useRef, useState } from "react";

import {
  assignMainCurrencyToWalletsWithoutOne,
  setMainCurrency,
} from "@/db/repositories/currencies";
import { DEFAULT_WALLET_NAME } from "@/db/seed";
import { currencyName, currencySymbol, searchCatalog } from "@/lib/currencyCatalog";
import { usePreferencesStore } from "@/store/preferences";

import type { PickerCurrency } from "@/features/currencies/components/CurrencyPickerList";
import { deviceCurrencyCode } from "./localeCurrency";
import { useWalletDraft, type WalletDraft } from "./useWalletDraft";

export const ONBOARDING_STEPS = ["welcome", "currency", "wallet", "ready"] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** The label the pinned primary action carries on each step. */
const PRIMARY_LABELS: Record<OnboardingStep, string> = {
  welcome: "Get started",
  currency: "Continue",
  wallet: "Create wallet",
  ready: "Start tracking",
};

export type OnboardingFlow = {
  step: OnboardingStep;
  stepIndex: number;
  stepCount: number;
  canGoBack: boolean;
  back: () => void;
  primaryLabel: string;
  primary: () => void;
  /** Steps 2 and 3 are optional; the other two have nothing to skip. */
  canSkip: boolean;
  skip: () => void;
  busy: boolean;
  currency: {
    code: string;
    query: string;
    setQuery: (next: string) => void;
    select: (code: string) => void;
    results: PickerCurrency[];
  };
  wallet: WalletDraft;
  summary: { currencyLabel: string; walletLabel: string };
};

export function useOnboardingFlow(): OnboardingFlow {
  const [stepIndex, setStepIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState(deviceCurrencyCode);
  const [query, setQuery] = useState("");
  const wallet = useWalletDraft();

  const step = ONBOARDING_STEPS[stepIndex];

  const results = useMemo<PickerCurrency[]>(
    () =>
      searchCatalog(query).map((currency) => ({
        code: currency.code,
        name: currency.name,
        symbol: currencySymbol(currency.code),
      })),
    [query],
  );

  const advance = useCallback(() => {
    setStepIndex((current) => Math.min(current + 1, ONBOARDING_STEPS.length - 1));
  }, []);

  const back = useCallback(() => {
    setStepIndex((current) => Math.max(current - 1, 0));
  }, []);

  /**
   * The main currency, written the way the settings picker writes it: the
   * repository owns the enabled-list bookkeeping, and the in-memory preference
   * cache the formatters read is refreshed from what actually landed. Wallets
   * with no currency of their own inherit it — on a first run that is the
   * seeded default wallet, and the answer is never anything else.
   */
  const commitCurrency = useCallback(async () => {
    await setMainCurrency(code);
    await assignMainCurrencyToWalletsWithoutOne(code);
    await usePreferencesStore.getState().hydrate();
  }, [code]);

  const complete = useCallback(async () => {
    await usePreferencesStore.getState().set("onboardingCompleted", true);
  }, []);

  /**
   * Runs one async transition, with the pinned action disabled meanwhile.
   *
   * The latch is a ref, not the `busy` state: `setBusy(true)` only takes effect
   * on the next render, so two taps inside one frame both read `busy === false`
   * and both commit — which on the wallet step inserts the wallet twice, the
   * second time as a duplicate, because the first write has already renamed the
   * seeded one. A rejected task is swallowed rather than left unhandled; the
   * step simply does not advance, exactly as a `false` result behaves.
   */
  const running = useRef(false);
  const run = useCallback(
    (task: () => Promise<boolean>) => {
      if (running.current) return;
      running.current = true;
      setBusy(true);
      void task()
        .then((ok) => {
          if (ok) advance();
        })
        .catch(() => undefined)
        .finally(() => {
          running.current = false;
          setBusy(false);
        });
    },
    [advance],
  );

  const primary = useCallback(() => {
    switch (step) {
      case "welcome":
        advance();
        return;
      case "currency":
        run(async () => {
          await commitCurrency();
          return true;
        });
        return;
      case "wallet":
        run(() => wallet.commit(code));
        return;
      case "ready":
        // Nothing to advance to: flipping the preference is what dismisses the
        // flow, since the root layout gates the tabs on it.
        run(async () => {
          await complete();
          return false;
        });
    }
  }, [advance, code, commitCurrency, complete, run, step, wallet]);

  /**
   * Skipping the currency still writes one: the picker opens on the locale
   * default, so "skip" persists exactly that unless the user chose otherwise.
   * Skipping the wallet writes nothing — the seeded default wallet stands, and
   * the wallets tab shows its own empty state until one is added.
   */
  const skip = useCallback(() => {
    if (step === "currency") {
      run(async () => {
        await commitCurrency();
        return true;
      });
      return;
    }
    if (step === "wallet") advance();
  }, [advance, commitCurrency, run, step]);

  return {
    step,
    stepIndex,
    stepCount: ONBOARDING_STEPS.length,
    canGoBack: stepIndex > 0 && stepIndex < ONBOARDING_STEPS.length - 1,
    back,
    primaryLabel: PRIMARY_LABELS[step],
    primary,
    canSkip: step === "currency" || step === "wallet",
    skip,
    busy,
    currency: { code, query, setQuery, select: setCode, results },
    wallet,
    summary: {
      currencyLabel: `${code} · ${currencyName(code)}`,
      walletLabel: wallet.label ?? DEFAULT_WALLET_NAME,
    },
  };
}
