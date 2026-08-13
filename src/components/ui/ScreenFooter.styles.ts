import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * One footer, one rhythm: the invariant gutter, `md` above the control and
     * `itemGap` between stacked controls (a keypad over its save button). The
     * bottom inset is added by the component, since it is device-dependent.
     */
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      gap: theme.layout.itemGap,
      backgroundColor: theme.colors.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
    },
    /** A bleeding panel meets the hairline; only it decides its own inset. */
    flush: {
      paddingTop: 0,
    },
  });
