import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.lg,
    },
    tile: {
      width: theme.layout.iconTile,
      height: theme.layout.iconTile,
      borderRadius: theme.radius.md,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceAlt,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
