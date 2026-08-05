import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.sm,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.itemGap,
    },
    intro: {
      marginBottom: theme.spacing.sm,
    },
  });
