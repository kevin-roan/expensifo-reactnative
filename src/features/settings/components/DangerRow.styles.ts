import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * Mirrors `IconTile size="sm"`: the leading column must be exactly as wide
     * as the one on the sibling nav rows, or this row's label sits off the
     * shared text edge and the group reads ragged.
     */
    tile: {
      width: theme.layout.tile.sm,
      height: theme.layout.tile.sm,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceAlt,
    },
  });
