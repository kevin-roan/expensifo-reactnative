import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    cell: {
      flexBasis: "22%",
      flexGrow: 1,
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    addTile: {
      width: theme.layout.tile.lg,
      height: theme.layout.tile.lg,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      borderWidth: theme.layout.borderWidth,
      borderStyle: "dashed",
      borderColor: theme.colors.borderStrong,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
