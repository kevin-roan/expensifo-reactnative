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
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      paddingHorizontal: theme.layout.cardPadding,
    },
    /** Title and its caption are one unit: the `sm` step, never a nudge. */
    body: { flex: 1, gap: theme.spacing.sm },
    pressed: { opacity: theme.opacity.pressed },
  });
