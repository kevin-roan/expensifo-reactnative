import { Linking, ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
} from "@/components/ui";
import { supportLinks } from "@/config/support";
import { useNoTabFab } from "@/store/tabFab";
import { useThemedStyles } from "@/theme";

import { DangerRow } from "../components/DangerRow";
import { SettingsSheets } from "../components/SettingsSheets";
import { useSettingsFlows } from "../hooks/useSettingsFlows";
import { createStyles } from "./SettingsScreen.styles";

/** Settings tab — the reference's item list, in its order and grouping. */
export function SettingsScreen() {
  const styles = useThemedStyles(createStyles);
  const flows = useSettingsFlows();
  const { privacyPolicyUrl } = supportLinks;

  useNoTabFab();

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader drawn title="Settings" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <SettingGroup>
          <SettingNavRow
            icon="design"
            title="Customization"
            subtitle="Visual settings and more"
            onPress={() => router.push("/settings/customization")}
          />
        </SettingGroup>

        <SettingGroup>
          <SettingNavRow
            icon="recurring"
            title="Recurrent Records"
            subtitle="View or delete recurrent records"
            onPress={() => router.push("/recurring")}
          />
          <Divider inset />
          <SettingNavRow
            icon="tag"
            title="Tags"
            subtitle="Manage your existing tags"
            onPress={() => router.push("/tags")}
          />
        </SettingGroup>

        <SettingGroup>
          <SettingNavRow
            icon="parcel"
            title="Backup"
            subtitle="Create backup and change settings"
            onPress={() => router.push("/settings/backup")}
          />
          <Divider inset />
          <SettingNavRow
            icon="restore"
            title="Restore Backup"
            subtitle="Restore data from a saved backup"
            onPress={flows.openRestore}
          />
          <Divider inset />
          <SettingNavRow
            icon="note"
            title="Import from CSV"
            subtitle="Import records from a CSV file or clipboard"
            onPress={() => router.push("/settings/csv-import")}
          />
          <Divider inset />
          <DangerRow
            title="Delete"
            subtitle="Delete all the data"
            onPress={flows.openDelete}
          />
        </SettingGroup>

        <SettingGroup>
          {/* Shown only once this build has a privacy policy of its own; it
              used to open the reference app's, on somebody else's repo. */}
          {privacyPolicyUrl === null ? null : (
            <>
              <SettingNavRow
                icon="info"
                title="Info"
                subtitle="Privacy policy and credits"
                onPress={() => {
                  void Linking.openURL(privacyPolicyUrl).catch(() => undefined);
                }}
              />
              <Divider inset />
            </>
          )}
          <SettingNavRow
            icon="feedback"
            title="Support"
            subtitle="Get help, give feedback, or contribute"
            onPress={() => router.push("/settings/feedback")}
          />
          <Divider inset />
          <SettingNavRow
            icon="bills"
            title="Logs"
            subtitle="Got problems? Check out the logs"
            onPress={() => router.push("/settings/logs")}
          />
        </SettingGroup>
      </ScrollView>

      <SettingsSheets flows={flows} />
    </Screen>
  );
}
