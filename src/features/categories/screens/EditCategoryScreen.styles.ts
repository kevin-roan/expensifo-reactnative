import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    preview: {
      alignItems: "center",
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.xxl,
    },
    form: {
      gap: theme.spacing.lg,
      paddingBottom: theme.spacing.xxl,
    },
    section: {
      paddingBottom: theme.spacing.lg,
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.md,
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
    },
  });
