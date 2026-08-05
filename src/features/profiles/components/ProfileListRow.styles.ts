import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.lg,
      minHeight: theme.layout.rowMinHeight,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    rowActive: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.borderStrong,
    },
    rowPressed: {
      opacity: theme.opacity.pressed,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
