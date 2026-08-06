import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: {
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      // The tile is a fixed column. A wide glyph ("CHF", "zł") must never widen
      // it, or the codes and names beside it stop lining up down the list.
      flexGrow: 0,
      flexShrink: 0,
      overflow: "hidden",
      paddingHorizontal: theme.spacing.xxs,
    },
    /** Optically centred: ink centred in the square, no Android font padding. */
    glyph: {
      textAlign: "center",
      textAlignVertical: "center",
      includeFontPadding: false,
    },
    sm: { width: theme.layout.tile.sm, height: theme.layout.tile.sm },
    md: { width: theme.layout.tile.md, height: theme.layout.tile.md },
    lg: {
      width: theme.layout.tile.xl,
      height: theme.layout.tile.xl,
      borderRadius: theme.radius.lg,
    },
    surface: { backgroundColor: theme.colors.surfaceAlt },
    outline: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    inverse: { backgroundColor: theme.colors.inverseSurface },
  });
