import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.lg,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    swatch: {
      width: theme.spacing.md,
      height: theme.spacing.md,
      borderRadius: theme.radius.xs,
      backgroundColor: theme.colors.accent,
    },
    muted: {
      backgroundColor: theme.colors.textDisabled,
    },
  });
