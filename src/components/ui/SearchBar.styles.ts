import { StyleSheet, type ViewStyle } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background,
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.lg,
      gap: theme.spacing.sm,
      height: theme.layout.fieldHeight,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      ...(theme.elevation.low as ViewStyle),
    },
    input: { flex: 1, paddingVertical: 0, color: theme.colors.text },
  });
