import { View } from "react-native";
import { router } from "expo-router";

import {
  AppText,
  Card,
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingToggleRow,
} from "@/components/ui";
import { keyboardCopy } from "@/placeholders/misc";
import { keyboardSettings } from "@/placeholders/settings";
import { keypadKeys, keypadOperators } from "@/placeholders/transactions";
import { useThemedStyles } from "@/theme";
import { KeypadPreview } from "../components/KeypadPreview";
import { OptionSelectRow } from "../components/OptionSelectRow";
import { createStyles } from "./KeyboardSettingsScreen.styles";

/** Keyboard settings: pad preview, entry mode and behaviour toggles. */
export function KeyboardSettingsScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader title="Keyboard" onBack={() => router.back()} />

      <Card variant="surface" radiusKey="xl" style={styles.previewCard}>
        <View style={styles.previewHeading}>
          <AppText variant="overline" color="textTertiary">
            {keyboardCopy.previewCaption}
          </AppText>
          <AppText variant="amountHero">{keyboardSettings.previewAmountLabel}</AppText>
        </View>

        <KeypadPreview keys={keypadKeys} operators={keypadOperators} />
      </Card>

      <SettingGroup title={keyboardCopy.modeGroupTitle}>
        {keyboardSettings.options.map((option, index) => (
          <View key={option.key}>
            {index > 0 ? <Divider /> : null}
            <OptionSelectRow option={option} selected={index === 0} />
          </View>
        ))}
      </SettingGroup>

      <SettingGroup title={keyboardCopy.behaviourGroupTitle}>
        <SettingToggleRow
          title={keyboardCopy.operatorsRow.title}
          subtitle={keyboardCopy.operatorsRow.subtitle}
          value
        />
        <Divider inset />
        <SettingToggleRow
          title={keyboardCopy.hapticsRow.title}
          subtitle={keyboardCopy.hapticsRow.subtitle}
          value
        />
        <Divider inset />
        <SettingToggleRow
          title={keyboardCopy.bigKeysRow.title}
          subtitle={keyboardCopy.bigKeysRow.subtitle}
          value={false}
        />
      </SettingGroup>
    </Screen>
  );
}
