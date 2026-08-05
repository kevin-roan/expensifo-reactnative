import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.md,
    },
    rowSelected: {
      backgroundColor: theme.colors.surfaceAlt,
    },
    rowPressed: {
      opacity: theme.opacity.pressed,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
