import { Fragment } from "react";

import { AmountText, Card, Divider, EmptyState, IconTile, ListRow } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { RecordRowView } from "../types";
import { createStyles } from "./RecordsList.styles";

type RecordsListProps = {
  records: RecordRowView[];
  emptyTitle: string;
  onSelectRecord: (id: number) => void;
};

/** The record list shown under the "Records" grouping. */
export function RecordsList({ records, emptyTitle, onSelectRecord }: RecordsListProps) {
  const styles = useThemedStyles(createStyles);

  if (records.length === 0) {
    return <EmptyState icon="note" title={emptyTitle} />;
  }

  return (
    <Card variant="surface" radiusKey="lg" padded={false} style={styles.card}>
      {records.map((record, index) => (
        <Fragment key={record.id}>
          {index > 0 ? <Divider /> : null}
          <ListRow
            title={record.title}
            subtitle={record.subtitleLabel}
            left={<IconTile name={record.icon} size="sm" shape="squircle" />}
            right={
              <AmountText
                value={record.amountLabel}
                direction={record.direction}
                variant="amountSmall"
                showArrow
              />
            }
            onPress={() => onSelectRecord(record.id)}
            style={styles.row}
          />
        </Fragment>
      ))}
    </Card>
  );
}
