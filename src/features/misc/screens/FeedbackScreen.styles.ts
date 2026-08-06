import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** A heading and its caption are one unit, so they close up to `sm`. */
    intro: {
      gap: theme.spacing.sm,
    },
    cards: {
      gap: theme.layout.itemGap,
    },
  });
