import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.spacing.lg,
    },
    list: {
      gap: theme.spacing.xxs,
    },
    selectAll: {
      paddingVertical: theme.spacing.md,
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      backgroundColor: theme.colors.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
  });
