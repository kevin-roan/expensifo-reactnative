import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    /**
     * The gutter is invariant (§3 rule 1) — the hero panel bleeds out of it and
     * re-pads itself. Major blocks are separated by `sectionGap`, never by a
     * margin on a child, and the scroll runs out in `giant` so the last row
     * clears the tab bar and the FAB.
     */
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** No hero to tuck under the app bar, so the list breathes at the top. */
    contentTop: {
      paddingTop: theme.spacing.xxl,
    },
  });
