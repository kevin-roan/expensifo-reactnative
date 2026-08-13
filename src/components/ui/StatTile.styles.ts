import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      padding: theme.layout.cardPadding,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      borderColor: theme.colors.border,
    },
    surface: { backgroundColor: theme.colors.surface },
    outline: {
      backgroundColor: "transparent",
      borderWidth: StyleSheet.hairlineWidth,
    },
    onInverse: { backgroundColor: theme.colors.inverseSurfaceAlt },
    /** Label and its figure are one unit: the `sm` step. */
    text: { flexShrink: 1, gap: theme.spacing.sm, alignItems: "flex-start" },
  });
