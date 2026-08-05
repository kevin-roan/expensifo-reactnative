import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.spacing.lg,
      paddingBottom: theme.spacing.giant,
    },
    grid: { flexDirection: "row", gap: theme.spacing.md },
    gridItem: { flex: 1 },
    preview: { gap: theme.spacing.sm },
    previewInner: { padding: theme.layout.cardPadding, gap: theme.spacing.xs },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xxl,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
  });
