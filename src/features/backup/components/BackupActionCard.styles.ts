import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The card and its "last backup" line are one unit — gap, never margin. */
    wrapper: {
      gap: theme.layout.itemGap,
    },
    /**
     * A feature card: flat `surface` with a hairline and no elevation. Depth is
     * the tonal step down to the tile inside it, never a shadow or a fill.
     */
    card: {
      padding: theme.spacing.none,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      overflow: "hidden",
    },
    /** Feature-card padding, and three vertical steps only: tile · text · action. */
    body: {
      padding: theme.spacing.xl,
      gap: theme.layout.itemGap,
    },
    tile: {
      width: theme.layout.tile.lg,
      height: theme.layout.tile.lg,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceAlt,
    },
    /** A title and its caption are a single unit. */
    text: {
      gap: theme.spacing.sm,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
  });
