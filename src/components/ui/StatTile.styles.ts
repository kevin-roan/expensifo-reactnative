import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      padding: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderColor: theme.colors.border,
    },
    surface: { backgroundColor: theme.colors.surface },
    outline: {
      backgroundColor: "transparent",
      borderWidth: StyleSheet.hairlineWidth,
    },
    onInverse: { backgroundColor: theme.colors.inverseSurfaceAlt },
    text: { gap: theme.spacing.xxs },
  });
