import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Sections are sibling cards, so they keep the list rhythm. */
    root: {
      gap: theme.layout.itemGap,
    },
    /** A header and its card are one unit. */
    section: {
      gap: theme.spacing.sm,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
      minHeight: theme.layout.rowMinHeight,
    },
    title: {
      flex: 1,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
