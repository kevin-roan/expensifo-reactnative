import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.layout.sectionGap,
      paddingBottom: theme.spacing.giant,
    },
    block: {
      gap: theme.spacing.md,
    },
    form: {
      gap: theme.spacing.lg,
    },
    messageInput: {
      minHeight: 132,
      textAlignVertical: "top",
      paddingTop: theme.spacing.md,
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
  });
