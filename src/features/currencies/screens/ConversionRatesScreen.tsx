import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { ArrowClockwise } from "phosphor-react-native";

import {
  AppText,
  Divider,
  IconButton,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingToggleRow,
} from "@/components/ui";
import { currencies } from "@/placeholders";
import { conversionRatesCopy } from "@/placeholders/currencies";
import { useTheme, useThemedStyles } from "@/theme";
import { RateEditSheet } from "../components/RateEditSheet";
import { RateRow } from "../components/RateRow";
import { createStyles } from "./ConversionRatesScreen.styles";

/** Manual conversion-rate list with an edit sheet. */
export function ConversionRatesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [editorVisible, setEditorVisible] = useState(false);

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader
        title={conversionRatesCopy.title}
        onBack={() => router.back()}
        right={
          <IconButton variant="surface">
            <ArrowClockwise
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
        }
      />

      <View style={styles.metaRow}>
        <AppText variant="caption" color="textSecondary">
          {conversionRatesCopy.lastUpdatedLabel}
        </AppText>
        <AppText variant="caption" color="textTertiary">
          {conversionRatesCopy.sourceLabel}
        </AppText>
      </View>

      <SettingGroup>
        <SettingToggleRow
          icon="refresh"
          title={conversionRatesCopy.autoUpdateTitle}
          subtitle={conversionRatesCopy.autoUpdateSubtitle}
          value
        />
      </SettingGroup>

      <SettingGroup title={conversionRatesCopy.sectionTitle}>
        {currencies.map((currency, index) => (
          <View key={currency.code}>
            {index > 0 ? <Divider inset /> : null}
            <RateRow currency={currency} onPress={() => setEditorVisible(true)} />
          </View>
        ))}
      </SettingGroup>

      <RateEditSheet
        visible={editorVisible}
        currency={currencies[1]}
        value={currencies[1].rateLabel ?? ""}
        onClose={() => setEditorVisible(false)}
      />
    </Screen>
  );
}
