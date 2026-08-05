import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    grid: {
      gap: theme.spacing.sm,
    },
    row: {
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
  });
