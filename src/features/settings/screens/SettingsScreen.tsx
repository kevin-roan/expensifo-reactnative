import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  ConfirmSheet,
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
} from "@/components/ui";
import { deleteAllData } from "@/db/repositories/backup";
import { useSessionStore } from "@/store/session";
import { useThemedStyles } from "@/theme";

import { DangerRow } from "../components/DangerRow";
import { createStyles } from "./SettingsScreen.styles";

/** How far the "delete all data" confirmation has got. */
type DeleteStep = "idle" | "first" | "second";

/** Settings tab — the reference's item list, in its order. */
export function SettingsScreen() {
  const styles = useThemedStyles(createStyles);
  const [deleteStep, setDeleteStep] = useState<DeleteStep>("idle");

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Settings" />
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
            icon="cash"
            title="Currencies"
            subtitle="Manage your currencies and conversion rates"
            onPress={() => router.push("/settings/currencies")}
          />
          <Divider inset />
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
          <Divider inset />
          <SettingNavRow
            icon="profile"
            title="Profiles"
            subtitle="Switch between separate sets of records"
            onPress={() => router.push("/profiles")}
          />
        </SettingGroup>

        <SettingGroup>
          <SettingNavRow
            icon="parcel"
            title="Backup and restore"
            subtitle="Create backups, restore them, and set retention"
            onPress={() => router.push("/settings/backup")}
          />
          <Divider inset />
          <SettingNavRow
            icon="note"
            title="Import from CSV"
            subtitle="Import records from pasted CSV text"
            onPress={() => router.push("/settings/csv-import")}
          />
          <Divider inset />
          <DangerRow
            title="Delete all data"
            subtitle="Erase every record, wallet, category and tag"
            onPress={() => setDeleteStep("first")}
          />
        </SettingGroup>

        <SettingGroup>
          <SettingNavRow
            icon="feedback"
            title="Support"
            subtitle="Get help, give feedback, or contribute"
            onPress={() => router.push("/settings/feedback")}
          />
          <Divider inset />
          <SettingNavRow
            icon="profile"
            title="Contributors"
            subtitle="The people who built the app"
            onPress={() => router.push("/settings/contributors")}
          />
        </SettingGroup>
      </ScrollView>

      <ConfirmSheet
        visible={deleteStep === "first"}
        title="Critical action"
        body="Do you really want to delete all the data? Records, wallets, categories and tags are all erased."
        cancelLabel="No"
        confirmLabel="Yes"
        destructive
        onCancel={() => setDeleteStep("idle")}
        onConfirm={() => setDeleteStep("second")}
      />

      <ConfirmSheet
        visible={deleteStep === "second"}
        title="This cannot be undone"
        body="The app is reset to a single empty profile with one default wallet. Saved backups are kept."
        cancelLabel="Cancel"
        confirmLabel="Delete everything"
        destructive
        onCancel={() => setDeleteStep("idle")}
        onConfirm={() => {
          setDeleteStep("idle");
          void (async () => {
            await deleteAllData();
            // The old profile is gone; adopt the freshly seeded default one.
            await useSessionStore.getState().refresh();
          })();
        }}
      />
    </Screen>
  );
}
