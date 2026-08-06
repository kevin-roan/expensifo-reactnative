import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * DESIGN.md §10 hero header: a flat `surfaceAlt` panel that bleeds past the
     * screen gutter by exactly `-screenPadding`, re-pads to it, and rounds `xl`
     * at the bottom. The tonal step is the depth — no gradient, no shadow.
     * The filter label and the total are one unit, so they are spaced by `gap`.
     */
    hero: {
      marginHorizontal: -theme.layout.screenPadding,
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xs,
      paddingBottom: theme.spacing.xl,
      gap: theme.spacing.sm,
      borderBottomLeftRadius: theme.radius.xl,
      borderBottomRightRadius: theme.radius.xl,
      backgroundColor: theme.colors.surfaceAlt,
    },
    /**
     * `alignSelf` keeps the pressable the width of its own text, so the caret
     * sits against the label rather than the far edge of the panel.
     */
    labelRow: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.xs,
    },
    /**
     * `amountHero` is JetBrains Mono Light at 42/50 — a far taller line box than
     * the caption above it. The mono face already carries its own leading, so
     * the total takes no extra vertical padding: the panel's `xl` bottom edge
     * is its breathing room, and the `sm` panel gap is the tie to the label.
     */
    total: { alignSelf: "stretch" },
    breakdown: {
      gap: theme.layout.itemGap,
    },
    bucket: {
      gap: theme.spacing.sm,
    },
  });
