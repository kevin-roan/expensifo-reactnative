import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    preview: {
      alignItems: "center",
      paddingTop: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    group: {
      gap: theme.spacing.md,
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
