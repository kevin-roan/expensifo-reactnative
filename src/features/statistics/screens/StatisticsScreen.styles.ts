import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/**
 * The scroll rhythm shared by the statistics screen and its drill-downs: one
 * `sectionGap` between every major block — header, period selector, tab body —
 * and a `giant` tail so the last row clears the tab bar and the FAB.
 */
export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.layout.sectionGap,
      paddingBottom: theme.spacing.giant,
    },
    /** The loading placeholder holds the block's height instead of collapsing. */
    loading: {
      paddingVertical: theme.spacing.xxl,
    },
  });
