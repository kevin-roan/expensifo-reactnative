import type { ReactNode } from "react";
import { View } from "react-native";

import { AppText, Card } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./StatChartCard.styles";

type StatChartCardProps = {
  title: string;
  captionLabel?: string;
  centered?: boolean;
  footer?: ReactNode;
  children: ReactNode;
};

/** Titled shell every chart on the statistics screens sits inside. */
export function StatChartCard({
  title,
  captionLabel,
  centered = false,
  footer,
  children,
}: StatChartCardProps) {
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
      <View style={[styles.body, centered && styles.centered]}>{children}</View>
      {footer}
    </Card>
  );
}
