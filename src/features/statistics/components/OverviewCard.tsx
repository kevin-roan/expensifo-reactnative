import type { ReactNode } from "react";
import { View } from "react-native";

import { AmountText, AppText, Card } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { OverviewView } from "../types";
import { createStyles } from "./OverviewCard.styles";

type OverviewCardProps = {
  overview: OverviewView;
  direction?: "income" | "expense" | "neutral";
  /** Chart toggles, rendered as a trailing icon-button row above the figure. */
  actions?: ReactNode;
};

/**
 * The hero of every tab: the period total in the mono money face, with its
 * average and median beneath. The toggles sit on their own line so the figure
 * keeps the full column width and never has to compete with a control.
 */
export function OverviewCard({
  overview,
  direction = "neutral",
  actions,
}: OverviewCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="surface" radiusKey="lg" padded={false} style={styles.card}>
      {actions ? <View style={styles.actions}>{actions}</View> : null}

      <AmountText value={overview.totalLabel} direction={direction} variant="amountHero" />

      <View style={styles.figures}>
        <AppText variant="caption" color="textSecondary">
          {overview.averageLabel}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {overview.medianLabel}
        </AppText>
      </View>
    </Card>
  );
}
