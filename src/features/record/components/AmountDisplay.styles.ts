import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The hero of the editor. The scroll view already opens on `xxl` and spaces
     * its blocks with `sectionGap`, so the hero carries no padding of its own —
     * one owner for that space, never two.
     */
    container: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    amountRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
      alignSelf: "stretch",
    },
    /**
     * Symbol and figures share a baseline rather than a line box: the mono hero
     * carries a 50pt line against the symbol's 28pt one, so centring the boxes
     * would float the symbol. Baseline alignment is the optical answer, and it
     * removes the old `paddingTop` nudge.
     */
    figures: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "center",
      gap: theme.spacing.xs,
      flexShrink: 1,
    },
    /** Mono is wider per digit than a proportional face — long amounts shrink. */
    figure: {
      flexShrink: 1,
    },
    signBox: {
      width: theme.layout.tile.sm,
      height: theme.layout.tile.sm,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.xs,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    caret: {
      width: theme.spacing.xxs,
      height: theme.spacing.huge,
      borderRadius: theme.radius.xs,
      backgroundColor: theme.colors.text,
    },
  });
