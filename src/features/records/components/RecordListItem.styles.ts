import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radius.md,
    },
    rowSelected: {
      backgroundColor: theme.colors.surface,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
    trailing: {
      alignItems: "flex-end",
      gap: theme.spacing.xxs,
    },
    amount: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
  });
