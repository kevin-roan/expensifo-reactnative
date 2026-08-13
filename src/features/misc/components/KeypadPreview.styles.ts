import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      flexDirection: "row",
      gap: theme.spacing.sm,
      padding: theme.spacing.sm,
      borderRadius: theme.radius.lg,
      borderCurve: theme.borderCurve,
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
      borderCurve: theme.borderCurve,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    gridKey: {
      width: "30%",
      flexGrow: 1,
    },
    utilityKey: {
      alignSelf: "stretch",
    },
    keyInverse: {
      borderColor: theme.colors.inverseSurface,
    },
  });
