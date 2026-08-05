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
  });
