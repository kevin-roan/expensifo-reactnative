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
    },
    inverted: {
      backgroundColor: theme.colors.inverseSurface,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      marginVertical: theme.spacing.xs,
    },
    body: { flex: 1, gap: theme.spacing.xxs },
    pressed: { opacity: theme.opacity.pressed },
  });
