import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The header block. It carries no fill: the action row and the period row
     * sit straight on the screen background, so the list below is not divided
     * off by a tonal step. Spacing alone separates them. The two rows inside are
     * one unit, so they are spaced by `gap`, never margin.
     */
    hero: {
      paddingTop: theme.spacing.xs,
      paddingBottom: theme.spacing.lg,
      gap: theme.spacing.sm,
    },
    /** `simplifyHomeAppBar`: no panel, same vertical rhythm as the other bars. */
    plain: {
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      minHeight: theme.layout.headerHeight,
      gap: theme.spacing.md,
    },
    actions: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      /**
       * Optical, not mathematical: a `plain` icon button carries its own inner
       * padding, so the cluster is pulled out by one step to put the glyphs —
       * not their touch targets — on the gutter the amounts column sits on.
       */
      marginRight: -theme.spacing.sm,
    },
  });
