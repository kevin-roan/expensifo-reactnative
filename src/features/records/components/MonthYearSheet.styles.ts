import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: theme.spacing.md,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    cell: {
      width: "25%",
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.xxs,
    },
    shape: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.surface,
    },
    shapeSelected: {
      backgroundColor: theme.colors.accent,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
