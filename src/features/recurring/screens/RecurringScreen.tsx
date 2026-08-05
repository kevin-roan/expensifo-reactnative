import { Fragment } from "react";
import { ScrollView, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { router } from "expo-router";

import { Divider, EmptyState, Screen, ScreenHeader } from "@/components/ui";
import { staggerDelay, useTheme, useThemedStyles } from "@/theme";

import { PeriodGroupHeader } from "../components/PeriodGroupHeader";
import { RecurringPatternRow } from "../components/RecurringPatternRow";
import { useRecurringScreen } from "../hooks/useRecurringScreen";
import { createStyles } from "./RecurringScreen.styles";

/** Recurrent records page: patterns grouped by the period they repeat on. */
export function RecurringScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const { groups, loading, openPattern, confirmDelete } = useRecurringScreen();

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Recurrent Records" onBack={() => router.back()} />
      </View>

      {groups.length === 0 ? (
        <View style={styles.empty}>
          {loading ? null : (
            <EmptyState
              icon="recurring"
              title="No recurrent records yet"
              description="Set a record to repeat and its pattern is listed here."
            />
          )}
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {groups.map((group, index) => (
            <Animated.View
              key={group.key}
              style={styles.group}
              entering={FadeIn.duration(theme.durations.base).delay(staggerDelay(index))}
            >
              <PeriodGroupHeader periodLabel={group.periodLabel} totalLabel={group.totalLabel} />
              <Divider />
              {group.rows.map((row, rowIndex) => (
                <Fragment key={row.id}>
                  {rowIndex > 0 ? <Divider inset /> : null}
                  <RecurringPatternRow
                    row={row}
                    onPress={() => openPattern(row.id)}
                    onDelete={() => confirmDelete(row)}
                  />
                </Fragment>
              ))}
            </Animated.View>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}
