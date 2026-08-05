import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.layout.sectionGap,
      paddingBottom: theme.spacing.giant,
    },
    previewCard: {
      gap: theme.spacing.lg,
    },
    previewHeading: {
      alignItems: "center",
      gap: theme.spacing.xxs,
    },
  });
