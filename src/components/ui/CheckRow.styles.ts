import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    pressed: { opacity: theme.opacity.pressed },
    box: {
      width: theme.iconSize.md,
      height: theme.iconSize.md,
      borderRadius: theme.radius.xs,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
      alignItems: "center",
      justifyContent: "center",
    },
    boxChecked: {
      backgroundColor: theme.colors.accent,
      borderColor: theme.colors.accent,
    },
  });
