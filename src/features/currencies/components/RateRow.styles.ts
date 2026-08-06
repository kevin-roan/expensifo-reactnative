import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { gap: theme.spacing.sm, paddingVertical: theme.spacing.md },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
    },
    /** Natural width: the code sits right after its fixed-width tile. */
    leading: { flexShrink: 0 },
    field: { flex: 1 },
    /** Digits right-align, so every rate on the page shares one column. */
    input: { textAlign: "right" },
    /**
     * The caption starts where the code does — one tile plus its gap in from
     * the row's leading edge.
     */
    usedBy: { paddingLeft: theme.layout.tile.sm + theme.spacing.md },
  });
