import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Inside one unit, so the tightest step on the scale. */
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    bar: {
      width: theme.spacing.lg,
      height: theme.spacing.xs,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.surfaceSunken,
    },
    active: {
      width: theme.spacing.xxxl,
      backgroundColor: theme.colors.text,
    },
    done: {
      backgroundColor: theme.colors.borderStrong,
    },
  });
