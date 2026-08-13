import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** One key per line, so a long label truncates instead of reflowing. */
    stack: {
      gap: theme.spacing.sm,
    },
    /** Two or three keys that always fit — centred under the canvas. */
    inline: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: theme.spacing.lg,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
    label: {
      flex: 1,
    },
    swatch: {
      width: theme.spacing.md,
      height: theme.spacing.md,
      borderRadius: theme.radius.xs,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.accent,
    },
    muted: {
      backgroundColor: theme.colors.textDisabled,
    },
    /** The figures column: mono, tabular, right-aligned across every row. */
    value: {
      textAlign: "right",
    },
  });
