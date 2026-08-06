import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  ConfirmSheet,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
} from "@/components/ui";
import { usePreferencesStore } from "@/store/preferences";
import { useThemedStyles } from "@/theme";

import { AdditionalSection } from "../components/AdditionalSection";
import { AppearanceSection } from "../components/AppearanceSection";
import { HomepageSection } from "../components/HomepageSection";
import { LocalizationSection } from "../components/LocalizationSection";
import { NumberFormatSection } from "../components/NumberFormatSection";
import { StatisticsSection } from "../components/StatisticsSection";
import { createStyles } from "./CustomizationScreen.styles";

/** Customization page — every row reads and writes its stored preference. */
export function CustomizationScreen() {
  const styles = useThemedStyles(createStyles);
  const resetAll = usePreferencesStore((state) => state.resetAll);
  const [resetVisible, setResetVisible] = useState(false);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Customization" onBack={() => router.back()} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <LocalizationSection />
        <AppearanceSection />
        <NumberFormatSection />
        <HomepageSection />
        <StatisticsSection />
        <AdditionalSection />

        <SettingGroup>
          <SettingNavRow
            title="Restore all the default configurations"
            subtitle="Every setting on this page goes back to its default"
            onPress={() => setResetVisible(true)}
          />
        </SettingGroup>
      </ScrollView>

      <ConfirmSheet
        visible={resetVisible}
        title="Restore defaults"
        body="Every customization setting goes back to its default value. Your records, wallets and categories are not touched."
        cancelLabel="Cancel"
        confirmLabel="Restore"
        onCancel={() => setResetVisible(false)}
        onConfirm={() => {
          setResetVisible(false);
          void resetAll();
        }}
      />
    </Screen>
  );
}
