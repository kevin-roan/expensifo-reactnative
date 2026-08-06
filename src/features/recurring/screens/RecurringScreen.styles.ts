import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    /**
     * Same skeleton as the tabs: the invariant gutter, `xxl` under the header,
     * a `giant` tail, and `sectionGap` between period groups — a gap on the
     * parent, never a margin on a group.
     */
    content: {
      flexGrow: 1,
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** Header, rule and rows are one unit, so they sit `sm` apart. */
    group: {
      gap: theme.spacing.sm,
    },
  });
