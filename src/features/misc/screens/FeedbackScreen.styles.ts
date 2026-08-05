import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.layout.sectionGap,
      paddingBottom: theme.spacing.giant,
    },
    intro: {
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    cards: {
      gap: theme.layout.itemGap,
    },
  });
