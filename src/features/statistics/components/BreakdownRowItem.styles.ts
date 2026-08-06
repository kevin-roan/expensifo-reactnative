import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The record list's rhythm exactly: `md` gap, `md` vertical, 56 minimum. */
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
    /** One unit: `sm`, as every other row's body. */
    body: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    labelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
    },
    label: {
      flex: 1,
    },
    /**
     * The figures column. Both lines are mono and tabular and right-aligned to
     * the same edge, so amounts and percentages stack in true columns. Mono sets
     * a shorter line box than the Inter label beside it, so the column is
     * centred against the label rather than baseline-hung.
     */
    figures: {
      alignItems: "flex-end",
    },
    percent: {
      textAlign: "right",
    },
  });
