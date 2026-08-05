import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: {
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surfaceAlt,
    },
    sm: { width: theme.layout.tile.sm, height: theme.layout.tile.sm },
    md: { width: theme.layout.tile.md, height: theme.layout.tile.md },
    lg: { width: theme.layout.tile.lg, height: theme.layout.tile.lg },
  });
