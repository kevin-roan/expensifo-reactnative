import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The search bar is its own block: the `sectionGap` below it here matches
     * the `sectionGap` every picker screen puts above it, so it sits in even
     * air on the screen gutter.
     */
    container: { flex: 1, gap: theme.layout.sectionGap },
    list: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      paddingHorizontal: theme.spacing.lg,
    },
    listContent: { paddingBottom: theme.spacing.md },
  });
