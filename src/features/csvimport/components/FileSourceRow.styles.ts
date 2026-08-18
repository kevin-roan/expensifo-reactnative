import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The button and the file it chose are one unit — gap, never margin. */
    wrapper: {
      gap: theme.spacing.sm,
    },
    chosen: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    /** The rule and its word sit on one line, the rule filling both sides. */
    separator: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
    },
    rule: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
    },
  });
