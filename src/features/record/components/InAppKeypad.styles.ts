import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      gap: theme.spacing.sm,
      padding: theme.spacing.sm,
      borderRadius: theme.radius.lg,
    },
    column: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    key: {
      flex: 1,
      minHeight: theme.layout.rowMinHeight,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    /**
     * Operator and utility keys read as secondary through their border, not a
     * second fill: the fill is whatever the keypad-colour preference resolved to.
     */
    keySecondary: {
      borderColor: theme.colors.borderStrong,
    },
    keySubmit: {
      backgroundColor: theme.colors.inverseSurface,
      borderColor: theme.colors.inverseSurface,
    },
    keyDisabled: {
      opacity: theme.opacity.disabled,
    },
    /** The equals key takes the height of the two rows it replaces. */
    submit: {
      flex: 2,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
