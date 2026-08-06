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
    previewCard: {
      gap: theme.spacing.lg,
    },
    previewHeading: {
      alignItems: "center",
      gap: theme.spacing.xxs,
    },
  });
