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
    yAxis: {
      width: theme.layout.chart.axisGutter,
      justifyContent: "space-between",
      alignItems: "flex-end",
      paddingRight: theme.spacing.sm,
    },
    plotColumn: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    xAxis: {
      flexDirection: "row",
    },
    /** The annotation's end label, hugging the plot's right edge. */
    annotationLabel: {
      position: "absolute",
      right: 0,
    },
    /** The nudge keeps neighbouring month labels from touching. */
    xAxisCell: {
      flex: 1,
      paddingHorizontal: theme.spacing.xxs,
    },
  });
