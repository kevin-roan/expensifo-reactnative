import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      width: "100%",
    },
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    plotColumn: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    /**
     * The same gutter, on the same side, as the bar chart's. The two charts
     * stack on the balance tab: an axis that swapped sides between them would
     * read as two unrelated figures rather than one period seen twice.
     */
    yAxis: {
      width: theme.layout.chart.axisGutter,
      justifyContent: "space-between",
      alignItems: "flex-end",
      paddingRight: theme.spacing.sm,
    },
    xAxis: {
      flexDirection: "row",
    },
    xAxisLabel: {
      position: "absolute",
      paddingHorizontal: theme.spacing.xxs,
    },
  });
