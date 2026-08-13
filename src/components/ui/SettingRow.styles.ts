import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    section: { gap: theme.spacing.sm },
    group: {
      overflow: "hidden",
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderCurve: theme.borderCurve,
      paddingHorizontal: theme.layout.cardPadding,
    },
  });
