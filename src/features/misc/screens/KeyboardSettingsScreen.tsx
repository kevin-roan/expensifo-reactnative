import { useMemo } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  AppText,
  Card,
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
} from "@/components/ui";
import { PreferenceOptionRow } from "@/features/settings";
import { useFormatSettings, usePreferences } from "@/store/preferences";
import { formatAmount } from "@/lib/format";
import { useTheme, useThemedStyles } from "@/theme";

import { resolveKeypadAppearance } from "../components/keypadAppearance";
import { KeypadPreview } from "../components/KeypadPreview";
import { createStyles } from "./KeyboardSettingsScreen.styles";

/** `amountInputKeyboardType` = 2 is the in-app keypad. */
const IN_APP_KEYBOARD = 2;
/** The pad's right-hand column, top to bottom; dismiss closes it. */
const KEYPAD_UTILITIES = ["backspace", "sign", "dismiss"] as const;
/** A sample amount so the preview reflects the number-format preferences. */
const PREVIEW_AMOUNT = 1234.5;

/** Keyboard settings: entry mode, in-app pad appearance and a live preview. */
export function KeyboardSettingsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const {
    amountInputKeyboardType,
    inAppKeyboardScale,
    inAppKeyboardBackgroundColor,
    inAppKeyboardButtonColor,
    inAppKeyboardTextColor,
    decimalSeparator,
  } = usePreferences();
  const formatSettings = useFormatSettings();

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

  const inAppSelected = amountInputKeyboardType === IN_APP_KEYBOARD;
  // The same twelve keys the pad lays out, in the same reading order.
  const keys = useMemo(
    () => [
      "1", "2", "3",
      "4", "5", "6",
      "7", "8", "9",
      "gear", "0", decimalSeparator,
    ],
    [decimalSeparator],
  );

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Keyboard Settings" onBack={() => router.back()} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <SettingGroup title="Keyboard type">
          <PreferenceOptionRow
            preference="amountInputKeyboardType"
            title="Amount input keyboard type"
          />
        </SettingGroup>

        {inAppSelected ? (
          <>
            <SettingGroup title="Appearance">
              <PreferenceOptionRow
                preference="inAppKeyboardScale"
                title="Keyboard size"
              />
              <Divider />
              <PreferenceOptionRow
                preference="inAppKeyboardBackgroundColor"
                title="Background colour"
              />
              <Divider />
              <PreferenceOptionRow
                preference="inAppKeyboardButtonColor"
                title="Button colour"
              />
              <Divider />
              <PreferenceOptionRow
                preference="inAppKeyboardTextColor"
                title="Button text colour"
              />
            </SettingGroup>

            <Card variant="surface" radiusKey="xl" style={styles.previewCard}>
              <View style={styles.previewHeading}>
                <AppText variant="overline" color="textTertiary">
                  Preview
                </AppText>
                <AppText variant="amountLarge">
                  {formatAmount(PREVIEW_AMOUNT, formatSettings)}
                </AppText>
              </View>

              <KeypadPreview
                keys={keys}
                utilities={KEYPAD_UTILITIES}
                appearance={appearance}
              />
            </Card>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
