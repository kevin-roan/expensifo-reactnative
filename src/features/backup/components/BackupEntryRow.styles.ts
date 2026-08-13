import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The shared list-row metric: `rowMinHeight` with `md` above and below. */
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      paddingVertical: theme.spacing.md,
      gap: theme.layout.itemGap,
    },
    tile: {
      width: theme.layout.tile.sm,
      height: theme.layout.tile.sm,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceSunken,
    },
    /** One unit: `sm`, as every other row's body. */
    body: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    /** Shrinks before the badge does, so the badge never wraps off the row. */
    name: {
      flexShrink: 1,
    },
    /**
     * Sizes are not money, so they stay in the interface face; the fixed,
     * right-aligned column is what keeps them reading as one column.
     */
    sizeColumn: {
      minWidth: theme.layout.tile.xl,
      alignItems: "flex-end",
    },
    /** 44pt target for the destructive menu. */
    menu: {
      width: theme.layout.tile.md,
      height: theme.layout.tile.md,
      alignItems: "center",
      justifyContent: "center",
    },
    pressed: { opacity: theme.opacity.pressed },
  });
