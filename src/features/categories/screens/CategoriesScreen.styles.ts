import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.lg,
    },
    segments: {
      marginTop: theme.spacing.xs,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      paddingTop: theme.spacing.sm,
    },
  });
