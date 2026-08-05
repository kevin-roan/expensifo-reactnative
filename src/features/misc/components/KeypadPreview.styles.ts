import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    grid: {
      flex: 3,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    column: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    key: {
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    gridKey: {
      width: "31%",
      flexGrow: 1,
    },
    operatorKey: {
      flex: 1,
    },
  });
