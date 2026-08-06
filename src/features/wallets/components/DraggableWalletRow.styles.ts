import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The handle stands in for the wallet glyph while reordering, so it must
     * match `IconTile`'s `sm` footprint exactly — same edge, same radius. Any
     * other size would re-flow the name and balance the moment reorder mode
     * turns on. Outlined rather than filled: it is a control, not a tile.
     */
    handle: {
      width: theme.layout.tile.sm,
      height: theme.layout.tile.sm,
      borderRadius: theme.radius.md,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
  });
