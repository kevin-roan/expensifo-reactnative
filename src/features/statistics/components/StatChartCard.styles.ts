import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      gap: theme.spacing.lg,
    },
    header: {
      gap: theme.spacing.xxs,
    },
    body: {
      alignItems: "stretch",
    },
    centered: {
      alignItems: "center",
    },
  });
