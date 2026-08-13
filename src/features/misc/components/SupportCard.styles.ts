import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** `md` is the icon-to-label gap every row in the app uses — match it. */
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      minHeight: theme.layout.rowMinHeight,
    },
    tile: {
      width: theme.layout.iconTile,
      height: theme.layout.iconTile,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceAlt,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
