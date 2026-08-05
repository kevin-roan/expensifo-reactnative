import { Fragment } from "react";

import { Card, Divider } from "@/components/ui";
import type { AggregatedItem } from "@/placeholders/statisticsExtra";
import { useThemedStyles } from "@/theme";
import { AggregatedRow } from "./AggregatedRow";
import { createStyles } from "./AggregatedList.styles";

type AggregatedListProps = {
  items: AggregatedItem[];
  onSelectItem: (id: string) => void;
};

/** Divided card of aggregated share rows. */
export function AggregatedList({ items, onSelectItem }: AggregatedListProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="surface" radiusKey="lg" padded={false} style={styles.card}>
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {index > 0 ? <Divider /> : null}
          <AggregatedRow item={item} onSelect={onSelectItem} />
        </Fragment>
      ))}
    </Card>
  );
}
