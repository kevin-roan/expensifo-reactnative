import { useState } from "react";

import { AppText, ListRow, OptionSheet } from "@/components/ui";
import { usePreference, usePreferencesStore } from "@/store/preferences";
import type { FontChoice } from "@/theme";

type FontRowProps<S> = {
  /** The catalogue key this row reads and writes. */
  preference: "appFont" | "amountFont";
  title: string;
  /** The families on offer — `UI_FONTS` or `AMOUNT_FONTS`. */
  fonts: readonly FontChoice<S>[];
  /** The specimen the row and its picker rows show, e.g. "Aa" or "1,234". */
  specimen: string;
};

/**
 * A typeface row. It is built on `ListRow` rather than `PreferenceOptionRow`
 * for the same reason the colour row is: the value IS the thing being shown, so
 * a list of names in one face would tell nobody what they were choosing. Every
 * option renders its own label and specimen in the family it names, and the
 * write goes through the preferences store — the theme is rebuilt from it, so
 * the whole app re-renders in the new face with no reload.
 */
export function FontRow<S>({ preference, title, fonts, specimen }: FontRowProps<S>) {
  const value = usePreference(preference);
  const setPreference = usePreferencesStore((state) => state.set);
  const [pickerVisible, setPickerVisible] = useState(false);

  const current = fonts.find((font) => font.id === value) ?? fonts[0];

  return (
    <>
      <ListRow
        title={title}
        subtitle={current.label}
        right={
          <AppText variant="bodyStrong" style={{ fontFamily: current.preview }}>
            {specimen}
          </AppText>
        }
        showChevron
        onPress={() => setPickerVisible(true)}
      />
      <OptionSheet
        visible={pickerVisible}
        title={title}
        options={fonts.map((font) => ({
          value: font.id,
          label: font.label,
          description: specimen,
          titleStyle: { fontFamily: font.preview },
          subtitleStyle: { fontFamily: font.preview },
        }))}
        selected={current.id}
        onClose={() => setPickerVisible(false)}
        onSelect={(next) => {
          setPickerVisible(false);
          void setPreference(preference, next);
        }}
      />
    </>
  );
}
