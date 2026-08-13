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
      borderCurve: theme.borderCurve,
      paddingHorizontal: theme.layout.cardPadding,
    },
    /**
     * Title over its caption is one object, so it takes `labelGap` — the
     * stacked-text step — not the `sm` that separates a label from a control.
     * Every row in the app that stacks two lines uses this same gap.
     */
    body: { flex: 1, gap: theme.layout.labelGap },
    pressed: { opacity: theme.opacity.pressed },
  });
