import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    /** Editor skeleton, as the wallet and category editors use it. */
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** Monogram over its name — one unit, so `sm`, as the wallet editor has it. */
    preview: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    /** Sibling field rows: `itemGap`, matching every other editor's form. */
    fields: {
      gap: theme.layout.itemGap,
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      gap: theme.spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
  });
