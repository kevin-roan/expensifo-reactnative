import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    frame: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.lg,
      borderCurve: theme.borderCurve,
      overflow: "hidden",
    },
    /** Header and body rows differ only in fill — never in column geometry. */
    headerRow: {
      flexDirection: "row",
      height: theme.layout.tile.sm,
      backgroundColor: theme.colors.surfaceAlt,
    },
    bodyRow: {
      flexDirection: "row",
      height: theme.layout.tile.md,
      backgroundColor: theme.colors.background,
    },
    /**
     * One fixed column width for every cell in the table, header included, so
     * the columns stay in register. Wider content scrolls; it never squashes.
     */
    cell: {
      width: theme.spacing.giant * 2,
      paddingHorizontal: theme.spacing.md,
      justifyContent: "center",
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: theme.colors.border,
    },
    /** The frame already draws the outer edge. */
    lastCell: {
      borderRightWidth: 0,
    },
  });
