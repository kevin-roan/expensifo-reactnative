import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.layout.sectionGap,
      paddingBottom: theme.spacing.giant,
    },
    /** Same field stack as the wallet, category and profile editors. */
    fields: { gap: theme.layout.itemGap },
    /**
     * Top-aligned: a helper message under one field must not drag the other
     * field's box down with it.
     */
    grid: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.layout.itemGap,
    },
    gridItem: { flex: 1 },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
  });
