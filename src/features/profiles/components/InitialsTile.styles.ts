import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: {
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.pill,
    },
    surface: {
      backgroundColor: theme.colors.surfaceAlt,
    },
    inverse: {
      backgroundColor: theme.colors.inverseSurface,
    },
    outline: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
  });
