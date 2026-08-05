import { useMemo } from "react";
import { create } from "zustand";

import {
  defaultPreferences,
  getAllPreferences,
  resetAllPreferences,
  setPreference,
  type PreferenceKey,
  type Preferences,
} from "@/db/repositories/preferences";
import type {
  CurrencySymbolPosition,
  CurrencySymbolSpacing,
  DateFormatPreference,
  FirstDayOfWeekPreference,
  FormatSettings,
} from "@/lib/format";

export type PreferencesState = {
  preferences: Preferences;
  /** False until `hydrate` has resolved; the defaults are in use meanwhile. */
  hydrated: boolean;
  hydrate: () => Promise<void>;
  set: <K extends PreferenceKey>(key: K, value: Preferences[K]) => Promise<void>;
  resetAll: () => Promise<void>;
};

/**
 * The preference cache the whole app reads from.
 *
 * Preferences are read on nearly every render (formatting alone touches five of
 * them), so they live in memory rather than behind a query. Writes go through
 * the repository first — it owns the cross-preference invariants — and the
 * state is then refreshed from what was actually persisted, never from the
 * value that was requested.
 */
export const usePreferencesStore = create<PreferencesState>((set) => ({
  preferences: defaultPreferences(),
  hydrated: false,

  hydrate: async () => {
    const preferences = await getAllPreferences();
    set({ preferences, hydrated: true });
  },

  set: async (key, value) => {
    await setPreference(key, value);
    // A write can adjust neighbours — changing the decimal separator can clear
    // the group separator — so the whole set is re-read rather than patched.
    set({ preferences: await getAllPreferences() });
  },

  resetAll: async () => {
    await resetAllPreferences();
    set({ preferences: await getAllPreferences() });
  },
}));

/** Every preference, at its stored or default value. */
export const usePreferences = (): Preferences =>
  usePreferencesStore((state) => state.preferences);

/** A single preference, without re-rendering on unrelated changes. */
export const usePreference = <K extends PreferenceKey>(key: K): Preferences[K] =>
  usePreferencesStore((state) => state.preferences[key]);

/** The preferences `@/lib/format` needs, in the shape it expects. */
export function useFormatSettings(): FormatSettings {
  const preferences = usePreferences();
  return useMemo(() => toFormatSettings(preferences), [preferences]);
}

/** Persisted indices → the named unions the formatting layer speaks in. */
const SYMBOL_POSITIONS: readonly CurrencySymbolPosition[] = ["locale", "left", "right"];
const SYMBOL_SPACINGS: readonly CurrencySymbolSpacing[] = ["space", "none"];
const DATE_FORMATS: readonly DateFormatPreference[] = [
  "system",
  "dd/MM/yyyy",
  "MM/dd/yyyy",
  "yyyy-MM-dd",
  "d MMM yyyy",
  "MMM d, yyyy",
];

const asDateFormat = (value: string): DateFormatPreference =>
  DATE_FORMATS.includes(value as DateFormatPreference)
    ? (value as DateFormatPreference)
    : "system";

const asFirstDayOfWeek = (value: number): FirstDayOfWeekPreference =>
  value >= 0 && value <= 7 ? (value as FirstDayOfWeekPreference) : "system";

/** The same mapping, for callers outside React (repositories, backups). */
export function toFormatSettings(preferences: Preferences): FormatSettings {
  return {
    decimalSeparator: preferences.decimalSeparator,
    groupSeparator: preferences.groupSeparator,
    decimalDigits: preferences.decimalDigits,
    showCurrencySymbol: preferences.showCurrencySymbol,
    currencySymbolPosition:
      SYMBOL_POSITIONS[preferences.currencySymbolPosition] ?? "locale",
    currencySymbolSpacing: SYMBOL_SPACINGS[preferences.currencySymbolSpacing] ?? "space",
    dateFormat: asDateFormat(preferences.dateFormat),
    firstDayOfWeek: asFirstDayOfWeek(preferences.firstDayOfWeek),
    mainCurrency: preferences.defaultCurrency === "" ? null : preferences.defaultCurrency,
  };
}

/** Reads the current preferences imperatively, outside a component. */
export const currentPreferences = (): Preferences =>
  usePreferencesStore.getState().preferences;
