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
      width: theme.spacing.xxxl,
      justifyContent: "space-between",
      alignItems: "flex-end",
      paddingRight: theme.spacing.sm,
    },
    plotColumn: {
      flex: 1,
    },
    xAxis: {
      flexDirection: "row",
      marginTop: theme.spacing.sm,
    },
    xAxisCell: {
      flex: 1,
    },
  });
