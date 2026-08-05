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
    },
    yAxis: {
      width: theme.spacing.xxxl,
      justifyContent: "space-between",
      alignItems: "flex-start",
      paddingLeft: theme.spacing.sm,
    },
    xAxis: {
      flexDirection: "row",
      marginTop: theme.spacing.sm,
    },
    xAxisLabel: {
      position: "absolute",
    },
  });
