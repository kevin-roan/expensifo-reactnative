import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/** Two caption lines, so a long category name never clips at one. */
const labelLines = 2;

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * Four to a row on any width: 4 × 20% leaves room for the three column
     * gaps, and `flexGrow` spends whatever is left, so a narrow phone cannot
     * push the fourth cell onto its own line.
     */
    cell: {
      flexBasis: "20%",
      flexGrow: 1,
    },
    /** The tile is `tile.lg`; the label reserves two lines so rows stay level. */
    cellContent: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    label: {
      minHeight: Number(theme.typography.caption.lineHeight) * labelLines,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
