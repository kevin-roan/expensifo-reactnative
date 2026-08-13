import { Fragment } from "react";
import { View } from "react-native";

import { EmptyState } from "@/components/ui";
import type { Record as DomainRecord } from "@/db/repositories/records";
import { DayGroupHeader } from "@/features/records/components/DayGroupHeader";
import { RecordListItem } from "@/features/records/components/RecordListItem";

import { useRecordDayGroups } from "../hooks/useRecordDayGroups";
import type { StatsContext } from "../viewModel";

type RecordsListProps = {
  records: readonly DomainRecord[];
  context: StatsContext;
  emptyTitle: string;
  onSelectRecord: (id: number) => void;
};

/**
 * The record list shown under the "Records" grouping: the reference reuses the
 * home tab's day list there — a header per day with that day's total — so this
 * renders the records feature's own rows, not a flat list of its own.
 */
export function RecordsList({ records, context, emptyTitle, onSelectRecord }: RecordsListProps) {
  const dayGroups = useRecordDayGroups(records, context);

  if (records.length === 0) {
    return <EmptyState icon="note" title={emptyTitle} />;
  }

  return (
    <View>
      {dayGroups.map((group) => (
        <Fragment key={group.key}>
          <DayGroupHeader group={group} />
          {group.records.map((record) => (
            <RecordListItem
              key={record.key}
              record={record}
              selectMode={false}
              selected={false}
              onPress={() => onSelectRecord(record.id)}
              onLongPress={() => onSelectRecord(record.id)}
            />
          ))}
        </Fragment>
      ))}
    </View>
  );
}
