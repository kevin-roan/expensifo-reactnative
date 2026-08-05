import { useState } from "react";

import { OptionSheet, SettingNavRow, SettingToggleRow } from "@/components/ui";
import {
  PREFERENCES,
  type PreferenceDefinition,
  type PreferenceKey,
  type PreferenceOption,
  type PreferenceScalar,
  type Preferences,
} from "@/db/repositories/preferences";
import { usePreference, usePreferencesStore } from "@/store/preferences";

/** The catalogue keys whose stored value is a switch. */
export type BooleanPreferenceKey = {
  [K in PreferenceKey]: Preferences[K] extends boolean ? K : never;
}[PreferenceKey];

const definitionOf = (key: PreferenceKey): PreferenceDefinition<PreferenceScalar> =>
  PREFERENCES[key] as PreferenceDefinition<PreferenceScalar>;

type OptionRowProps<K extends PreferenceKey> = {
  preference: K;
  title: string;
  /** Overrides the catalogue options when the set is computed (separators). */
  options?: readonly PreferenceOption<PreferenceScalar>[];
};

/**
 * A choice row bound to one preference: the current option's label is the
 * subtitle, tapping opens the picker, choosing writes through the store — which
 * re-reads every preference, so rows that depend on this one update with it.
 */
export function PreferenceOptionRow<K extends PreferenceKey>({
  preference,
  title,
  options,
}: OptionRowProps<K>) {
  const value = usePreference(preference) as PreferenceScalar;
  const setPreference = usePreferencesStore((state) => state.set);
  const [pickerVisible, setPickerVisible] = useState(false);

  const choices = options ?? definitionOf(preference).options ?? [];
  const current = choices.find((option) => option.value === value);

  return (
    <>
      <SettingNavRow
        title={title}
        subtitle={current?.label ?? String(value)}
        onPress={() => setPickerVisible(true)}
      />
      <OptionSheet
        visible={pickerVisible}
        title={title}
        options={choices}
        selected={value}
        onClose={() => setPickerVisible(false)}
        onSelect={(next) => {
          setPickerVisible(false);
          void setPreference(preference, next as Preferences[K]);
        }}
      />
    </>
  );
}

type ToggleRowProps = {
  preference: BooleanPreferenceKey;
  title: string;
  subtitle: string;
};

/** A switch row bound to one boolean preference. */
export function PreferenceToggleRow({
  preference,
  title,
  subtitle,
}: ToggleRowProps) {
  const value = usePreference(preference) as boolean;
  const setPreference = usePreferencesStore((state) => state.set);

  return (
    <SettingToggleRow
      title={title}
      subtitle={subtitle}
      value={value}
      onValueChange={(next) => {
        void setPreference(preference, next as Preferences[BooleanPreferenceKey]);
      }}
    />
  );
}
