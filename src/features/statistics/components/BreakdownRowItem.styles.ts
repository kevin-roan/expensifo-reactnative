import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      paddingHorizontal: theme.layout.cardPadding,
      paddingVertical: theme.spacing.md,
      minHeight: theme.layout.rowMinHeight,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    labelRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.sm,
    },
    label: {
      flex: 1,
    },
  });
