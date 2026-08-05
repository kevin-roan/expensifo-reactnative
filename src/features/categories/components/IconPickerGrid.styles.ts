import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
    },
    cell: {
      width: "16.666%",
      alignItems: "center",
      paddingVertical: theme.spacing.sm,
    },
  });
