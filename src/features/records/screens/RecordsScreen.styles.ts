import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    body: {
      flex: 1,
    },
    listHeader: {
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    listContent: {
      paddingBottom: theme.layout.tabBarHeight + theme.spacing.giant,
    },
  });
