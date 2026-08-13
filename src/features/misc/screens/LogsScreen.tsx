import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import { AppText, Badge, EmptyState, Screen, ScreenHeader } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { useAppLogs } from "../hooks/useAppLogs";
import { createStyles } from "./LogsScreen.styles";

/** Logs page: the in-app log history, newest first. */
export function LogsScreen() {
  const styles = useThemedStyles(createStyles);
  const logs = useAppLogs();

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Logs" onBack={() => router.back()} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {logs.length === 0 ? (
          <EmptyState
            icon="bills"
            title="No logs yet"
            description="Warnings and errors from this session will appear here."
          />
        ) : (
          <View style={styles.list}>
            {logs.map((log) => (
              <View key={log.id} style={styles.row}>
                <View style={styles.rowHeader}>
                  <Badge
                    label={log.levelLabel}
                    variant={log.level === "error" ? "solid" : "soft"}
                  />
                  <AppText variant="caption" color="textTertiary">
                    {log.timeLabel}
                  </AppText>
                </View>
                <AppText variant="label" color="textSecondary">
                  {log.message}
                </AppText>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
