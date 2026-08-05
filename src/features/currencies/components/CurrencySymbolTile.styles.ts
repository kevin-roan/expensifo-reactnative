import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: {
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
    },
    sm: { width: 36, height: 36 },
    md: { width: theme.layout.iconTile, height: theme.layout.iconTile },
    lg: { width: 64, height: 64, borderRadius: theme.radius.lg },
    surface: { backgroundColor: theme.colors.surfaceAlt },
    outline: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    inverse: { backgroundColor: theme.colors.inverseSurface },
  });
