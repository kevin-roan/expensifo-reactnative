import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The shared list-row metric — `rowMinHeight`, `md` padding, a `md` gap
     * between the monogram and the label — inside the card chrome that marks
     * the profile in use. The two lists read as one system.
     */
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.layout.itemGap,
      minHeight: theme.layout.rowMinHeight,
      padding: theme.spacing.md,
      borderRadius: theme.radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    rowActive: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.borderStrong,
    },
    rowPressed: {
      opacity: theme.opacity.pressed,
    },
    /** Name over its caption — one unit, so `sm`. */
    body: {
      flex: 1,
      gap: theme.spacing.sm,
      justifyContent: "center",
    },
  });
