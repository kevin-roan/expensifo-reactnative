import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Same box as `ScreenHeader`, so the bar swaps in without a jump. */
    bar: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.headerHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    /** Spacing is the parent's `gap` — no margin on a child. */
    title: {
      flex: 1,
    },
    /** The trailing pair sits `sm` apart, as `ScreenHeader`'s does. */
    actions: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
  });
