import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/**
 * One row height for the whole tab. The reorder list divides a drag distance by
 * it to work out the target slot, so it has to be exact — and it has to be the
 * same number in both modes or the list visibly jumps as reordering turns on.
 * `rowMinHeight` plus one `md` of row padding: a 36pt tile with `md` above and
 * below, which is also enough for a name over its caption.
 */
export const walletRowHeight = (theme: Theme): number =>
  theme.layout.rowMinHeight + theme.spacing.md;

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.layout.itemGap,
      height: walletRowHeight(theme),
      backgroundColor: theme.colors.background,
    },
    pressed: { opacity: theme.opacity.pressed },
    /** Name over its caption — one unit, so `sm` (§3 rule 3). */
    body: { flex: 1, gap: theme.spacing.sm, justifyContent: "center" },
    /**
     * The balance column. Mono digits only read as a column if their right edge
     * is shared, so the amount never shrinks and always ends on the gutter.
     */
    amount: { flexShrink: 0, alignItems: "flex-end" },
  });
