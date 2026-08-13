import { useState } from "react";

import { ColorSwatch, ListRow, OptionSheet } from "@/components/ui";
import { PREFERENCES } from "@/db/repositories/preferences";
import { usePreference, usePreferencesStore } from "@/store/preferences";
import { useTheme } from "@/theme";
import { skinSwatch } from "@/theme/colors";

const CHOICES = PREFERENCES.themeColor.options ?? [];

/**
 * The "Colors" row. It is the one preference whose value is a colour, so it is
 * also the one row that shows a swatch: the app is monochrome by default, and a
 * list of names alone would not tell anyone that it does not have to be.
 *
 * Every swatch is resolved for the scheme in force, so the amber a user picks in
 * the dark is the amber they will get.
 */
export function ThemeColorRow() {
  const theme = useTheme();
  const value = usePreference("themeColor");
  const setPreference = usePreferencesStore((state) => state.set);
  const [pickerVisible, setPickerVisible] = useState(false);

  const current = CHOICES.find((option) => option.value === value) ?? CHOICES[0];

  return (
    <>
      <ListRow
        title="Colors"
        subtitle={current?.label}
        right={<ColorSwatch color={theme.colors.accent} />}
        showChevron
        onPress={() => setPickerVisible(true)}
      />
      <OptionSheet
        visible={pickerVisible}
        title="Colors"
        options={CHOICES.map((option) => ({
          ...option,
          swatch: skinSwatch(option.value, theme.scheme),
        }))}
        selected={value}
        onClose={() => setPickerVisible(false)}
        onSelect={(next) => {
          setPickerVisible(false);
          void setPreference("themeColor", next);
        }}
      />
    </>
  );
}
