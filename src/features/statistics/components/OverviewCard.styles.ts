import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** A hero card, so `xl` padding — and `sm` between the parts of one unit. */
    card: {
      padding: theme.spacing.xl,
      gap: theme.spacing.sm,
    },
    actions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: theme.spacing.sm,
    },
    figures: {
      gap: theme.spacing.xxs,
    },
  });
