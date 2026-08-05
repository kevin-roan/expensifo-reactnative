import { useCallback } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { router } from "expo-router";

import { FloatingAddButton, Screen } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { DaySummaryCard } from "../components/DaySummaryCard";
import { RecordsAppBar } from "../components/RecordsAppBar";
import { RecordsList } from "../components/RecordsList";
import { RecordsSheets } from "../components/RecordsSheets";
import { SearchAppBar } from "../components/SearchAppBar";
import { SelectionAppBar } from "../components/SelectionAppBar";
import { useRecordsScreen } from "../hooks/useRecordsScreen";
import { useRecordsSheets } from "../hooks/useRecordsSheets";
import type { RecordRowView } from "../types";
import { createStyles } from "./RecordsScreen.styles";

/** Velocity past which a horizontal drag counts as a period change. */
const SWIPE_VELOCITY = 500;

/**
 * Home tab: the day-grouped record list for the visible period.
 *
 * Three app bars share the slot — select mode wins over search, which wins
 * over the default bar — mirroring how the reference swaps its own.
 */
export function RecordsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const model = useRecordsScreen();
  const sheets = useRecordsSheets();

  const { period, filters, selection } = model;

  const handlePress = useCallback(
    (record: RecordRowView) => {
      if (selection.active) {
        if (!record.isFuture) selection.toggle(record.id);
        return;
      }
      // Projected occurrences of a pattern have no row to open.
      if (record.isFuture) return;
      router.push(`/record/${record.id}`);
    },
    [selection],
  );

  const handleLongPress = useCallback(
    (record: RecordRowView) => {
      if (record.isFuture) return;
      selection.enter(record.id);
    },
    [selection],
  );

  /** Swiping the body moves the period, as the reference's list does. */
  const swipe = Gesture.Pan()
    .enabled(period.canShift && !selection.active)
    .activeOffsetX([-20, 20])
    .failOffsetY([-12, 12])
    .onEnd((event) => {
      if (event.velocityX > SWIPE_VELOCITY) period.shift(-1);
      else if (event.velocityX < -SWIPE_VELOCITY) period.shift(1);
    })
    .runOnJS(true);

  const header = (
    <View style={styles.listHeader}>
      <DaySummaryCard
        summary={model.summary}
        onWalletPress={() => sheets.show("walletFilter")}
      />
    </View>
  );

  return (
    <Screen>
      {selection.active ? (
        <SelectionAppBar
          count={selection.count}
          onClose={selection.exit}
          onDelete={() => void selection.deleteSelected()}
          onMenuPress={() => sheets.show("selectionMenu")}
        />
      ) : filters.searching ? (
        <SearchAppBar
          title={period.headerLabel}
          query={filters.query}
          onQueryChange={filters.setQuery}
          onBack={filters.stopSearch}
          onPeriodPress={() => sheets.show("period")}
          onStatisticsPress={() => router.push("/statistics")}
          onFilterPress={() => sheets.show("filter")}
          hasActiveFilters={filters.hasActiveFilters}
        />
      ) : (
        <RecordsAppBar
          profileName={model.profileName}
          periodLabel={period.headerLabel}
          canShift={period.canShift}
          simplified={model.simplifyAppBar}
          onProfilePress={() => router.push("/profiles")}
          onShiftBack={() => period.shift(-1)}
          onShiftForward={() => period.shift(1)}
          onPeriodPress={() => sheets.show("period")}
          onStatisticsPress={() => router.push("/statistics")}
          onSearchPress={filters.startSearch}
        />
      )}

      <GestureDetector gesture={swipe}>
        <View style={styles.body}>
          <RecordsList
            dayGroups={model.dayGroups}
            loading={model.loading}
            selectMode={selection.active}
            isSelected={selection.isSelected}
            onRecordPress={handlePress}
            onRecordLongPress={handleLongPress}
            header={header}
            contentContainerStyle={{
              paddingBottom: theme.layout.tabBarHeight + theme.spacing.giant,
            }}
          />
        </View>
      </GestureDetector>

      {selection.active ? null : (
        <FloatingAddButton onPress={() => router.push("/record/select-category")} />
      )}

      <RecordsSheets model={model} sheets={sheets} />
    </Screen>
  );
}
