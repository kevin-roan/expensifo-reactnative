import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * Title row and kind switch share one gutter and sit `itemGap` apart — the
     * gap belongs to this block, so neither child sets a margin of its own. The
     * first block below the header opens at `xxl`, as on every other screen.
     */
    header: {
      paddingHorizontal: theme.layout.screenPadding,
      gap: theme.layout.itemGap,
      paddingBottom: theme.spacing.xxl,
    },
    /** Empty state sits on the screen gutter and runs out like the list does. */
    empty: {
      flex: 1,
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
    },
  });
