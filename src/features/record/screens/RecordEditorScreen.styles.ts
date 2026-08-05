import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    gutter: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    scrollContent: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.xl,
      gap: theme.spacing.sm,
    },
    loading: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.md,
      gap: theme.spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.backgroundElevated,
    },
  });
