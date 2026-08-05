import { Divider, SettingGroup } from "@/components/ui";
import { groupSeparatorOptions } from "@/db/repositories/preferences";
import { usePreferences } from "@/store/preferences";

import { PreferenceOptionRow, PreferenceToggleRow } from "./PreferenceRows";

/**
 * The example under "Auto decimal input": with two decimal digits and a dot,
 * typing `5` yields `0.05`. No decimals at all means nothing is shifted.
 */
function autoDecimalExample(decimalDigits: number, separator: string): string {
  if (decimalDigits <= 0) return "Typing 5 becomes 5";
  const prefix = `0${separator}`.padEnd(decimalDigits + 1, "0");
  return `Typing 5 becomes ${prefix}5`;
}

/** Separators, decimal digits and how the currency symbol is placed. */
export function NumberFormatSection() {
  const preferences = usePreferences();
  const { decimalSeparator, groupSeparator, decimalDigits } = preferences;

  return (
    <SettingGroup title="Number & Formatting">
      <PreferenceOptionRow preference="decimalDigits" title="Decimal digits" />
      <Divider inset />
      <PreferenceOptionRow preference="decimalSeparator" title="Decimal separator" />
      <Divider inset />
      <PreferenceOptionRow
        preference="groupSeparator"
        title="Grouping separator"
        options={groupSeparatorOptions(decimalSeparator, groupSeparator)}
      />
      {decimalSeparator === "," ? (
        <>
          <Divider inset />
          <PreferenceToggleRow
            preference="overwriteDotWithComma"
            title="Overwrite the key `dot`"
            subtitle="When typing `dot`, it types `comma` instead"
          />
        </>
      ) : null}
      {decimalSeparator === "." ? (
        <>
          <Divider inset />
          <PreferenceToggleRow
            preference="overwriteCommaWithDot"
            title="Overwrite the key `comma`"
            subtitle="When typing `comma`, it types `dot` instead"
          />
        </>
      ) : null}
      <Divider inset />
      <PreferenceToggleRow
        preference="autoDecimalShift"
        title="Auto decimal input"
        subtitle={autoDecimalExample(decimalDigits, decimalSeparator)}
      />
      <Divider inset />
      <PreferenceOptionRow
        preference="currencySymbolPosition"
        title="Currency symbol position"
      />
      <Divider inset />
      <PreferenceOptionRow
        preference="currencySymbolSpacing"
        title="Currency symbol spacing"
      />
      <Divider inset />
      <PreferenceToggleRow
        preference="showCurrencySymbol"
        title="Show currency symbol"
        subtitle="Display the currency symbol next to amounts"
      />
    </SettingGroup>
  );
}
