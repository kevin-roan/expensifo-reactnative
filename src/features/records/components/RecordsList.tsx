import { useMemo, type ReactElement } from "react";
import { FlashList } from "@shopify/flash-list";

import { EmptyState } from "@/components/ui";

import type { DayGroupView, RecordRowView } from "../types";
import { DayGroupHeader } from "./DayGroupHeader";
import { RecordListItem } from "./RecordListItem";

/** The flattened list: a header per day, then that day's records. */
type ListItem =
  | { kind: "header"; key: string; group: DayGroupView }
  | { kind: "record"; key: string; record: RecordRowView };

type RecordsListProps = {
  dayGroups: DayGroupView[];
  loading: boolean;
  selectMode: boolean;
  isSelected: (id: number) => boolean;
  onRecordPress: (record: RecordRowView) => void;
  onRecordLongPress: (record: RecordRowView) => void;
  header: ReactElement;
  contentContainerStyle?: { paddingBottom?: number };
};

function flatten(dayGroups: DayGroupView[]): ListItem[] {
  const items: ListItem[] = [];
  for (const group of dayGroups) {
    items.push({ kind: "header", key: `day-${group.key}`, group });
    for (const record of group.records) {
      items.push({ kind: "record", key: record.key, record });
    }
  }
  return items;
}

/** The day-grouped record list. */
export function RecordsList({
  dayGroups,
  loading,
  selectMode,
  isSelected,
  onRecordPress,
  onRecordLongPress,
  header,
  contentContainerStyle,
}: RecordsListProps) {
  const items = useMemo(() => flatten(dayGroups), [dayGroups]);

  return (
    <FlashList
      data={items}
      keyExtractor={(item) => item.key}
      getItemType={(item) => item.kind}
      ListHeaderComponent={header}
      ListEmptyComponent={
        loading ? null : (
          <EmptyState
            icon="note"
            title="No entries yet"
            description="Records you add in this period show up here."
          />
        )
      }
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) =>
        item.kind === "header" ? (
          <DayGroupHeader group={item.group} />
        ) : (
          <RecordListItem
            record={item.record}
            selectMode={selectMode}
            selected={isSelected(item.record.id)}
            onPress={() => onRecordPress(item.record)}
            onLongPress={() => onRecordLongPress(item.record)}
          />
        )
      }
    />
  );
}
