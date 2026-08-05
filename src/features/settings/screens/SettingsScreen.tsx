import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
} from "@/components/ui";
import { eraseDataCopy, settingsCopy, settingsRows } from "@/placeholders/settingsRoot";
import { useThemedStyles } from "@/theme";

import { ConfirmSheet } from "../components/ConfirmSheet";
import { DangerZoneCard } from "../components/DangerZoneCard";
import { InfoRow } from "../components/InfoRow";
import { createStyles } from "./SettingsScreen.styles";

/** Settings tab — the item list of the reference settings page. */
export function SettingsScreen() {
  const styles = useThemedStyles(createStyles);
  const [eraseSheetVisible, setEraseSheetVisible] = useState(false);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title={settingsCopy.screenTitle} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <SettingGroup title={settingsCopy.appGroupTitle}>
          <SettingNavRow
            {...settingsRows.customization}
            onPress={() => router.push("/settings/customization")}
          />
          <Divider inset />
          <SettingNavRow
            {...settingsRows.currencies}
            onPress={() => router.push("/settings/currencies")}
          />
        </SettingGroup>

        <SettingGroup title={settingsCopy.dataGroupTitle}>
          <SettingNavRow
            {...settingsRows.recurring}
            onPress={() => router.push("/recurring")}
          />
          <Divider inset />
          <SettingNavRow {...settingsRows.tags} onPress={() => router.push("/tags")} />
          <Divider inset />
          <SettingNavRow
            {...settingsRows.profiles}
            onPress={() => router.push("/profiles")}
          />
          <Divider inset />
          <SettingNavRow
            {...settingsRows.backup}
            onPress={() => router.push("/settings/backup")}
          />
          <Divider inset />
          <SettingNavRow
            {...settingsRows.csvImport}
            onPress={() => router.push("/settings/csv-import")}
          />
        </SettingGroup>

        <SettingGroup title={settingsCopy.aboutGroupTitle}>
          <SettingNavRow
            {...settingsRows.info}
            onPress={() => router.push("/settings/about")}
          />
          <Divider inset />
          <SettingNavRow
            {...settingsRows.support}
            onPress={() => router.push("/settings/feedback")}
          />
          <Divider inset />
          <InfoRow {...settingsRows.version} value={settingsCopy.versionValue} />
        </SettingGroup>

        <DangerZoneCard
          title={eraseDataCopy.title}
          description={eraseDataCopy.description}
          actionLabel={eraseDataCopy.actionLabel}
          onPress={() => setEraseSheetVisible(true)}
        />
      </ScrollView>

      <ConfirmSheet
        visible={eraseSheetVisible}
        title={eraseDataCopy.sheetTitle}
        body={eraseDataCopy.sheetBody}
        cancelLabel={eraseDataCopy.cancelLabel}
        confirmLabel={eraseDataCopy.confirmLabel}
        onCancel={() => setEraseSheetVisible(false)}
        onConfirm={() => setEraseSheetVisible(false)}
      />
    </Screen>
  );
}
