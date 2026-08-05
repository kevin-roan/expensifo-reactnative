import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      overflow: "hidden",
      paddingHorizontal: theme.spacing.lg,
    },
    placeholder: {
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.xxl,
    },
  });
