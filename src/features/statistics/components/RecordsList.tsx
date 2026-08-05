import { Fragment } from "react";
import { View } from "react-native";

import { Card, Divider, SectionHeader } from "@/components/ui";
import type { Transaction } from "@/models";
import { useThemedStyles } from "@/theme";
import { RecordRow } from "./RecordRow";
import { createStyles } from "./RecordsList.styles";

type RecordsListProps = {
  title: string;
  records: Transaction[];
  onSelectRecord: (id: string) => void;
};

/** Records belonging to the drilled-down category or tag. */
export function RecordsList({ title, records, onSelectRecord }: RecordsListProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.block}>
      <SectionHeader title={title} variant="title" />

      <Card variant="surface" radiusKey="lg" padded={false} style={styles.card}>
        {records.map((record, index) => (
          <Fragment key={record.id}>
            {index > 0 ? <Divider /> : null}
            <RecordRow record={record} onSelect={onSelectRecord} />
          </Fragment>
        ))}
      </Card>
    </View>
  );
}
