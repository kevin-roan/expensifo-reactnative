import { Fragment } from "react";
import { View } from "react-native";

import { AppText, Card, Divider } from "@/components/ui";
import type { SummaryRow } from "@/models";
import { useThemedStyles } from "@/theme";
import { SummaryRowItem } from "./SummaryRowItem";
import { createStyles } from "./OverviewCard.styles";

type OverviewCardProps = {
  title: string;
  captionLabel?: string;
  rows: SummaryRow[];
};

/** Totals card for the overview tab — a divided stack of summary rows. */
export function OverviewCard({ title, captionLabel, rows }: OverviewCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="surface" radiusKey="lg" style={styles.card}>
      <View style={styles.header}>
        <AppText variant="title">{title}</AppText>
        {captionLabel ? (
          <AppText variant="caption" color="textTertiary">
            {captionLabel}
          </AppText>
        ) : null}
      </View>

      {rows.map((row, index) => (
        <Fragment key={row.id}>
          {index > 0 ? <Divider /> : null}
          <SummaryRowItem row={row} />
        </Fragment>
      ))}
    </Card>
  );
}
