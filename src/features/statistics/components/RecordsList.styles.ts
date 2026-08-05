import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    block: {
      gap: theme.spacing.sm,
    },
    card: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.layout.cardPadding,
    },
  });
