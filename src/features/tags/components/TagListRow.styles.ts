import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The shared list-row metric — `rowMinHeight` with `md` above and below —
     * and no horizontal padding of its own, so the tag name sits on the screen
     * gutter instead of one step inside it.
     */
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.layout.itemGap,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
    },
    rowSelected: {
      backgroundColor: theme.colors.surfaceAlt,
    },
    rowPressed: {
      opacity: theme.opacity.pressed,
    },
    body: {
      flex: 1,
      justifyContent: "center",
    },
  });
