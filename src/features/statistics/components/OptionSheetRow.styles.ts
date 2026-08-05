import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.md,
      minHeight: theme.layout.rowMinHeight,
      paddingVertical: theme.spacing.sm,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
