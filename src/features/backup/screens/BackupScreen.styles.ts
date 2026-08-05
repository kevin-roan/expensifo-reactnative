import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    section: {
      gap: theme.spacing.md,
    },
    listCard: {
      padding: 0,
      overflow: "hidden",
      paddingHorizontal: theme.spacing.lg,
    },
    restoreActions: {
      gap: theme.spacing.md,
    },
  });
