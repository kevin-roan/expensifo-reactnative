import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Message and the action list are two blocks; the rows inside are not. */
    content: { gap: theme.layout.itemGap },
    /** Rows carry their own padding — a gap here would double-count it. */
    list: { gap: theme.spacing.none },
    disabled: { opacity: theme.opacity.disabled },
    /**
     * The bare glyph occupies the same leading slot an `IconTile` would, so a
     * sheet row's title starts at the same x as a settings row's.
     */
    glyph: {
      width: theme.layout.tile.sm,
      alignItems: "center",
      justifyContent: "center",
    },
  });
