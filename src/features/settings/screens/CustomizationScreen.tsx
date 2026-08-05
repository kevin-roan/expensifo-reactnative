import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
  SettingToggleRow,
} from "@/components/ui";
import { themeOptions } from "@/placeholders/settings";
import {
  customizationCopy,
  customizationRows,
  customizationValues,
} from "@/placeholders/settingsRoot";
import { useThemedStyles } from "@/theme";

import { FormatPreviewCard } from "../components/FormatPreviewCard";
import { OptionPickerSheet } from "../components/OptionPickerSheet";
import { createStyles } from "./CustomizationScreen.styles";

/** Customization page — grouped preference rows over a format preview. */
export function CustomizationScreen() {
  const styles = useThemedStyles(createStyles);
  const [themeSheetVisible, setThemeSheetVisible] = useState(false);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title={customizationCopy.screenTitle} onBack={() => router.back()} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <FormatPreviewCard />

        <SettingGroup title={customizationCopy.localizationGroupTitle}>
          <SettingNavRow
            {...customizationRows.language}
            value={customizationValues.language}
          />
          <Divider inset />
          <SettingNavRow
            {...customizationRows.firstDay}
            value={customizationValues.firstDay}
          />
          <Divider inset />
          <SettingNavRow
            {...customizationRows.dateFormat}
            value={customizationValues.dateFormat}
          />
        </SettingGroup>

        <SettingGroup title={customizationCopy.appearanceGroupTitle}>
          <SettingNavRow
            {...customizationRows.themeStyle}
            value={customizationValues.themeStyle}
            onPress={() => setThemeSheetVisible(true)}
          />
          <Divider inset />
          <SettingToggleRow {...customizationRows.hideHomepageImage} value={false} />
        </SettingGroup>

        <SettingGroup title={customizationCopy.numbersGroupTitle}>
          <SettingNavRow
            {...customizationRows.decimalDigits}
            value={customizationValues.decimalDigits}
          />
          <Divider inset />
          <SettingNavRow
            {...customizationRows.decimalSeparator}
            value={customizationValues.decimalSeparator}
          />
          <Divider inset />
          <SettingNavRow
            {...customizationRows.groupSeparator}
            value={customizationValues.groupSeparator}
          />
          <Divider inset />
          <SettingToggleRow {...customizationRows.autoDecimalInput} value />
          <Divider inset />
          <SettingNavRow
            {...customizationRows.symbolPosition}
            value={customizationValues.symbolPosition}
          />
          <Divider inset />
          <SettingToggleRow {...customizationRows.showCurrencySymbol} value />
        </SettingGroup>

        <SettingGroup title={customizationCopy.homepageGroupTitle}>
          <SettingNavRow
            {...customizationRows.homepageInterval}
            value={customizationValues.homepageInterval}
          />
          <Divider inset />
          <SettingNavRow
            {...customizationRows.overviewInterval}
            value={customizationValues.overviewInterval}
          />
          <Divider inset />
          <SettingToggleRow {...customizationRows.showNotes} value={false} />
          <Divider inset />
          <SettingToggleRow {...customizationRows.showTags} value />
          <Divider inset />
          <SettingToggleRow {...customizationRows.showWalletName} value />
          <Divider inset />
          <SettingToggleRow {...customizationRows.showFutureRecurrent} value={false} />
        </SettingGroup>

        <SettingGroup title={customizationCopy.statisticsGroupTitle}>
          <SettingNavRow
            {...customizationRows.pieChartSlices}
            value={customizationValues.pieChartSlices}
          />
        </SettingGroup>

        <SettingGroup title={customizationCopy.additionalGroupTitle}>
          <SettingNavRow
            {...customizationRows.keyboard}
            value={customizationValues.keyboard}
            onPress={() => router.push("/settings/keyboard")}
          />
          <Divider inset />
          <SettingToggleRow {...customizationRows.restoreWalletAmount} value />
        </SettingGroup>
      </ScrollView>

      <OptionPickerSheet
        visible={themeSheetVisible}
        title={customizationCopy.themeSheetTitle}
        options={themeOptions}
        selectedKey="system"
        onClose={() => setThemeSheetVisible(false)}
      />
    </Screen>
  );
}
