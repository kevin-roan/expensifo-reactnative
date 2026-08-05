import { Fragment } from "react";
import { View } from "react-native";

import { AmountText, Card, Divider, EmptyState, IconTile, ListRow } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { BreakdownRow } from "../types";
import { BreakdownRowItem } from "./BreakdownRowItem";
import { createStyles } from "./BreakdownCard.styles";

type BreakdownCardProps = {
  rows: BreakdownRow[];
  emptyTitle: string;
  onSelectRow: (row: BreakdownRow) => void;
  /** Present only while a chart bucket is selected. */
  viewAll?: {
    label: string;
    amountLabel: string;
    onPress: () => void;
  };
};

/** The summary card: an optional "all" row, then one row per category or tag. */
export function BreakdownCard({
  rows,
  emptyTitle,
  onSelectRow,
  viewAll,
}: BreakdownCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="surface" radiusKey="lg" padded={false} style={styles.card}>
      {viewAll ? (
        <>
          <View style={styles.viewAll}>
            <ListRow
              title={viewAll.label}
              left={<IconTile name="star" size="sm" shape="squircle" />}
              right={<AmountText value={viewAll.amountLabel} variant="amountSmall" />}
              showChevron
              onPress={viewAll.onPress}
            />
          </View>
          <Divider />
        </>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState icon="note" title={emptyTitle} />
      ) : (
        rows.map((row, index) => (
          <Fragment key={row.key}>
            {index > 0 ? <Divider /> : null}
            <BreakdownRowItem row={row} onPress={onSelectRow} />
          </Fragment>
        ))
      )}
    </Card>
  );
}
