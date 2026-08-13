import { useMemo } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { ArrowsDownUp, Backspace, CaretDown, Gear } from "phosphor-react-native";

import { resolveKeypadAppearance } from "@/features/misc";
import { useFormatSettings, usePreferences } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import type { AmountInput } from "../hooks/useAmountInput";
import { KeypadButton } from "./KeypadButton";
import { keypadCopy } from "../copy";
import { createStyles } from "./InAppKeypad.styles";

type InAppKeypadProps = {
  /** Collapses the keypad out of the way; the tall key at the bottom right. */
  onHide: () => void;
  amount: AmountInput;
};

/**
 * The number pad: four even columns of four keys, digits under the thumb and
 * the utility keys down the right edge. There are no operator keys — an amount
 * is typed, not calculated — so every column is a plain 4-row stack and the
 * grid reads the same whichever key you look at.
 *
 * Backspace clears the whole field on a long press, the gear opens the keypad's
 * own appearance settings, and the tall key dismisses the pad.
 */
export function InAppKeypad({ amount, onHide }: InAppKeypadProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const { decimalSeparator } = useFormatSettings();
  const {
    inAppKeyboardScale,
    inAppKeyboardBackgroundColor,
    inAppKeyboardButtonColor,
    inAppKeyboardTextColor,
  } = usePreferences();

  const appearance = useMemo(
    () =>
      resolveKeypadAppearance(theme, {
        backgroundIndex: inAppKeyboardBackgroundColor,
        buttonIndex: inAppKeyboardButtonColor,
        textIndex: inAppKeyboardTextColor,
        scale: inAppKeyboardScale,
      }),
    [
      theme,
      inAppKeyboardBackgroundColor,
      inAppKeyboardButtonColor,
      inAppKeyboardTextColor,
      inAppKeyboardScale,
    ],
  );

  const digit = (key: string) => (
    <KeypadButton
      key={key}
      label={key}
      appearance={appearance}
      onPress={() => amount.pressKey(key)}
    />
  );
  const glyph = (Icon: typeof Gear, tint: string) => (
    <Icon size={theme.iconSize.md} color={tint} weight="bold" />
  );

  return (
    <View style={[styles.container, { backgroundColor: appearance.background }]}>
      <View style={styles.column}>
        {["1", "4", "7"].map(digit)}
        <KeypadButton
          icon={glyph(Gear, appearance.text)}
          accessibilityLabel={keypadCopy.settings}
          variant="secondary"
          appearance={appearance}
          onPress={() => router.push("/settings/keyboard")}
        />
      </View>
      <View style={styles.column}>{["2", "5", "8", "0"].map(digit)}</View>
      <View style={styles.column}>
        {["3", "6", "9"].map(digit)}
        <KeypadButton
          label={decimalSeparator}
          accessibilityLabel={keypadCopy.decimal}
          disabled={amount.decimalUsed}
          appearance={appearance}
          onPress={() => amount.pressKey(decimalSeparator)}
        />
      </View>
      <View style={styles.column}>
        <KeypadButton
          icon={glyph(Backspace, appearance.text)}
          accessibilityLabel={keypadCopy.backspace}
          variant="secondary"
          appearance={appearance}
          onPress={amount.backspace}
          onLongPress={amount.clear}
        />
        <KeypadButton
          icon={glyph(ArrowsDownUp, appearance.text)}
          accessibilityLabel={keypadCopy.toggleSign}
          variant="secondary"
          appearance={appearance}
          onPress={amount.toggleSign}
        />
        {/* Dismiss takes the height of the two rows it faces, so the right
            column ends on one key the thumb cannot miss. */}
        <View style={styles.dismiss}>
          <KeypadButton
            icon={glyph(CaretDown, theme.colors.inverseText)}
            accessibilityLabel={keypadCopy.hide}
            variant="submit"
            appearance={appearance}
            onPress={onHide}
          />
        </View>
      </View>
    </View>
  );
}
