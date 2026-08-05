import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: { gap: theme.spacing.lg },
    list: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      paddingHorizontal: theme.spacing.md,
      overflow: "hidden",
    },
    listContent: { paddingBottom: theme.spacing.xxl },
  });
