import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    gutter: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    /**
     * One gutter, one section gap: the amount hero and the field list are the
     * two blocks of this screen, and the space between them lives here rather
     * than as padding on either child. The tail is short on purpose — the
     * footer is an opaque bar, not a floating tab bar, so nothing can hide
     * under it.
     */
    scrollContent: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.xxl,
      gap: theme.layout.sectionGap,
    },
    loading: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingVertical: theme.spacing.md,
      gap: theme.layout.itemGap,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.backgroundElevated,
    },
  });
