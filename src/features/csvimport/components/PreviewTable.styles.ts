import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    frame: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.lg,
      overflow: "hidden",
    },
    headerRow: {
      flexDirection: "row",
      backgroundColor: theme.colors.surfaceAlt,
    },
    bodyRow: {
      flexDirection: "row",
      backgroundColor: theme.colors.background,
    },
    cell: {
      /** Fixed width keeps the columns aligned like a monospace table. */
      width: theme.spacing.giant * 2,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      justifyContent: "center",
    },
    cellWide: {
      width: theme.spacing.giant * 3,
    },
  });
