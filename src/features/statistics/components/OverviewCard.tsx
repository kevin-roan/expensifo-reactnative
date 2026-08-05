import type { ReactNode } from "react";
import { View } from "react-native";

import { AmountText, AppText, Card } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { OverviewView } from "../types";
import { createStyles } from "./OverviewCard.styles";

type OverviewCardProps = {
  overview: OverviewView;
  direction?: "income" | "expense" | "neutral";
  /** Chart toggles, rendered as a trailing icon-button row. */
  actions?: ReactNode;
};

/** Period total with its average and median beneath, plus the chart toggles. */
export function OverviewCard({
  overview,
  direction = "neutral",
  actions,
}: OverviewCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="surface" radiusKey="lg" style={styles.card}>
      <View style={styles.body}>
        <AmountText value={overview.totalLabel} direction={direction} variant="h2" />
        <AppText variant="caption" color="textSecondary">
          {overview.averageLabel}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {overview.medianLabel}
        </AppText>
      </View>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </Card>
  );
}
