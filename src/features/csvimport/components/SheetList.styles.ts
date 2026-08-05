import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** A long column list scrolls inside the sheet instead of growing it. */
    list: {
      maxHeight: theme.spacing.giant * 6,
    },
    empty: {
      paddingVertical: theme.spacing.lg,
    },
    field: {
      gap: theme.spacing.md,
    },
  });
