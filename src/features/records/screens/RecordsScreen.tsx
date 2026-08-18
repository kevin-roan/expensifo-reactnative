import { useCallback, useEffect } from "react";
import { Alert, BackHandler, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { router } from "expo-router";

import { Screen } from "@/components/ui";
import { getAllCategories } from "@/db/repositories/categories";
import { useFabTail } from "@/hooks/useFabTail";
import { useTabFab } from "@/store/tabFab";
import { useThemedStyles } from "@/theme";

import { DaySummaryCard } from "../components/DaySummaryCard";
import { RecordsAppBar } from "../components/RecordsAppBar";
import { RecordsList } from "../components/RecordsList";
import { RecordsSheets } from "../components/RecordsSheets";
import { SearchAppBar } from "../components/SearchAppBar";
import { SelectionAppBar } from "../components/SelectionAppBar";
import { useCsvExport } from "../hooks/useCsvExport";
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
  const styles = useThemedStyles(createStyles);
  const fabTail = useFabTail();
  const model = useRecordsScreen();
  const sheets = useRecordsSheets();

  const { period, filters, selection } = model;
  const csv = useCsvExport(model.visibleRecords);

  const handlePress = useCallback(
    (record: RecordRowView) => {
      if (selection.active) {
        if (!record.isFuture) selection.toggle(record.id);
        return;
      }
      // A projected occurrence has no row of its own: the reference opens it
      // read-only from its pattern instead of blocking the tap.
      if (record.isFuture) {
        if (record.patternId === null) return;
        router.push({
          pathname: "/record/[id]",
          params: {
            id: String(record.id),
            patternId: record.patternId,
            occurrence: String(record.utcMillis),
            readOnly: "1",
          },
        });
        return;
      }
      router.push(`/record/${record.id}`);
    },
    [selection],
  );

  useTabFab(
    "records",
    !selection.active,
    // The reference refuses to open the add-record flow while no category
    // exists — it shows the "No Category is set yet." dialog instead.
    useCallback(() => {
      getAllCategories().then(
        (categories) => {
          if (categories.length > 0) {
            router.push("/record/select-category");
            return;
          }
          Alert.alert(
            "No Category is set yet.",
            "You need to set a category first. Go to Category tab and add a new category.",
            [{ text: "OK" }],
          );
        },
        // The add button is the only way into the editor. A read that threw
        // used to reject an unawaited promise, so the button simply did
        // nothing — the same as not being wired up at all.
        (cause: unknown) => {
          Alert.alert(
            "The add button could not open",
            cause instanceof Error && cause.message.length > 0
              ? `The database could not be read.\n\n${cause.message}`
              : "The database could not be read.",
            [{ text: "OK" }],
          );
        },
      );
    }, []),
  );

  /** The reference confirms before a batch delete ever touches the database. */
  const handleDelete = useCallback(() => {
    Alert.alert(
      "Delete records?",
      `Are you sure you want to delete ${selection.count} record(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => void selection.deleteSelected(),
        },
      ],
    );
  }, [selection]);

  // The system back gesture leaves select mode before it can leave the screen,
  // as the reference's PopScope does.
  const { active: selectionActive, exit: exitSelection } = selection;
  useEffect(() => {
    if (!selectionActive) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      exitSelection();
      return true;
    });
    return () => subscription.remove();
  }, [selectionActive, exitSelection]);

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
      <DaySummaryCard summary={model.summary} />
    </View>
  );

  return (
    <Screen>
      {selection.active ? (
        <SelectionAppBar
          count={selection.count}
          onClose={selection.exit}
          onDelete={handleDelete}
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
          onMenuPress={() => sheets.show("overflowMenu")}
          hasActiveFilters={filters.hasActiveFilters}
        />
      ) : (
        <RecordsAppBar
          periodLabel={period.headerLabel}
          canShift={period.canShift}
          simplified={model.simplifyAppBar}
          onShiftBack={() => period.shift(-1)}
          onShiftForward={() => period.shift(1)}
          onPeriodPress={() => sheets.show("period")}
          onStatisticsPress={() => router.push("/statistics")}
          onSearchPress={filters.startSearch}
          onMenuPress={() => sheets.show("overflowMenu")}
        />
      )}

      <GestureDetector gesture={swipe}>
        <View style={styles.body}>
          <RecordsList
            dayGroups={model.dayGroups}
            loading={model.loading}
            error={model.error}
            onRetry={model.retry}
            selectMode={selection.active}
            isSelected={selection.isSelected}
            onRecordPress={handlePress}
            onRecordLongPress={handleLongPress}
            header={header}
            contentContainerStyle={{ paddingBottom: fabTail }}
          />
        </View>
      </GestureDetector>

      <RecordsSheets
        model={model}
        sheets={sheets}
        onExportCsv={csv.exportCsv}
        exportBusy={csv.busy}
      />
    </Screen>
  );
}
