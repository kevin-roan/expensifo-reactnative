import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    bar: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.headerHeight,
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
    },
    title: {
      flex: 1,
      marginLeft: theme.spacing.xs,
    },
  });
