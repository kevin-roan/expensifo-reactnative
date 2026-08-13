import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** A label over the strip it names — the `sm` label-to-control step. */
    column: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    /**
     * The selection band: the same surface a field uses, so the chosen value
     * sits in something that reads as an input rather than as a highlight.
     */
    band: {
      position: "absolute",
      left: 0,
      right: 0,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    item: {
      alignItems: "center",
      justifyContent: "center",
    },
  });
