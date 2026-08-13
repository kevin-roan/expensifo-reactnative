import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      justifyContent: "center",
      backgroundColor: theme.colors.background,
    },
    lifted: {
      zIndex: 1,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.backgroundElevated,
      ...(theme.elevation.medium as object),
    },
    handle: {
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.sm,
    },
  });
