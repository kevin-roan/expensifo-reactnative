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
    empty: {
      flex: 1,
    },
  });
