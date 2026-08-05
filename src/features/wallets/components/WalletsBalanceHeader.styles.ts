import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    block: {
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.lg,
      gap: theme.spacing.xxs,
    },
    labelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xxs,
    },
    breakdown: {
      gap: theme.spacing.sm,
    },
    bucket: {
      gap: theme.spacing.xxs,
    },
  });
