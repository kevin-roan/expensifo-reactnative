import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The header block. It carries no fill: the profile pill and the period row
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
      justifyContent: "space-between",
      minHeight: theme.layout.headerHeight,
      gap: theme.spacing.md,
    },
    /**
     * Outlined, not filled. The header carries no background of its own, so a
     * filled pill would be the only tonal step on the screen and would read as
     * heavier than the period row beside it.
     */
    profile: {
      flexShrink: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.pill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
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
