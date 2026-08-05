import { useMemo } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { ArrowsDownUp, Backspace, Check, Gear } from "phosphor-react-native";

import { resolveKeypadAppearance } from "@/features/misc";
import { useFormatSettings, usePreferences } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import type { AmountInput } from "../hooks/useAmountInput";
import { KeypadButton } from "./KeypadButton";
import { createStyles } from "./InAppKeypad.styles";

type InAppKeypadProps = {
  amount: AmountInput;
  /** Collapses a pending expression; the reference's equals key. */
  onSubmit: () => void;
};

/**
 * The calculator keypad, in the reference's four columns: operators along the
 * top, digits below, destructive keys on the right where a thumb finds them.
 * Backspace clears the whole field on a long press, and the gear in the first
 * column opens the keypad's own appearance settings, as the reference does.
 */
export function InAppKeypad({ amount, onSubmit }: InAppKeypadProps) {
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
  const operator = (key: string, label: string) => (
    <KeypadButton
      key={key}
      label={label}
      variant="secondary"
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
        {operator("*", "×")}
        {["1", "4", "7"].map(digit)}
        <KeypadButton
          icon={glyph(Gear, appearance.text)}
          variant="secondary"
          appearance={appearance}
          onPress={() => router.push("/settings/keyboard")}
        />
      </View>
      <View style={styles.column}>
        {operator("/", "÷")}
        {["2", "5", "8", "0"].map(digit)}
      </View>
      <View style={styles.column}>
        {operator("-", "−")}
        {["3", "6", "9"].map(digit)}
        <KeypadButton
          label={decimalSeparator}
          disabled={amount.decimalUsed}
          appearance={appearance}
          onPress={() => amount.pressKey(decimalSeparator)}
        />
      </View>
      <View style={styles.column}>
        {operator("+", "+")}
        <KeypadButton
          icon={glyph(Backspace, appearance.text)}
          variant="secondary"
          appearance={appearance}
          onPress={amount.backspace}
          onLongPress={amount.clear}
        />
        <KeypadButton
          icon={glyph(ArrowsDownUp, appearance.text)}
          variant="secondary"
          appearance={appearance}
          onPress={amount.toggleSign}
        />
        <View style={styles.submit}>
          <KeypadButton
            icon={glyph(Check, theme.colors.inverseText)}
            variant="submit"
            appearance={appearance}
            onPress={onSubmit}
          />
        </View>
      </View>
    </View>
  );
}
