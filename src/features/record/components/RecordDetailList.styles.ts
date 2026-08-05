import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      gap: theme.layout.itemGap,
    },
    note: {
      minHeight: 72,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.md,
      textAlignVertical: "top",
    },
  });
