import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * Two blocks — the mark and the words — so `sectionGap` between them, and
     * `xxl` of air under the step indicator before the first one (§3 rule 4).
     */
    body: {
      flex: 1,
      justifyContent: "center",
      paddingTop: theme.spacing.xxl,
      gap: theme.layout.sectionGap,
    },
    /** One flat tonal step to the inverse surface — no gradient, no shadow. */
    mark: {
      width: theme.layout.tile.xl,
      height: theme.layout.tile.xl,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.inverseSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    /** Wordmark and positioning line are siblings, so `itemGap`. */
    words: {
      gap: theme.layout.itemGap,
    },
    /** Overline and wordmark are one unit, so `sm`. */
    title: {
      gap: theme.spacing.sm,
    },
  });
