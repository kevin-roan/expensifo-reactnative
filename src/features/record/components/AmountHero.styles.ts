import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The hero of the editor. The scroll view already opens on `xxl` and spaces
     * its blocks with `sectionGap`, so the hero carries no padding of its own —
     * one owner for that space, never two. Figure over its caption is one
     * object, so they take the stacked-text step.
     */
    hero: {
      alignItems: "center",
      gap: theme.layout.labelGap,
    },
    figures: {
      alignSelf: "stretch",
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
    /**
     * The system keyboard's own field. It keeps the hero face and clears the
     * platform's default vertical padding, so the figure sits exactly where the
     * keypad's display puts it and switching keyboards moves nothing.
     */
    input: {
      flexShrink: 1,
      minWidth: theme.spacing.giant,
      paddingVertical: 0,
      color: theme.colors.text,
    },
    /**
     * The keypad has no system caret, so the hero draws one: a rule the height
     * of the figure's cap, sitting on the baseline the digits sit on.
     */
    caret: {
      width: theme.spacing.xxs,
      height: theme.spacing.xxxl,
      borderRadius: theme.radius.xs,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.accent,
    },
  });
