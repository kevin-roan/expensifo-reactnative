import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.layout.sectionGap,
      paddingBottom: theme.spacing.giant,
    },
    /** Header block and list are siblings: the parent's gap spaces them. */
    section: { gap: theme.layout.itemGap },
    /** Overline and its caption are one unit. */
    sectionHeader: { gap: theme.spacing.sm },
    list: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      paddingHorizontal: theme.spacing.lg,
    },
  });
