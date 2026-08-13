import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Same padding, gap and min-height as `ListRow` — it is one. */
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.md,
    },
    pressed: { opacity: theme.opacity.pressed },
    box: {
      width: theme.iconSize.md,
      height: theme.iconSize.md,
      borderRadius: theme.radius.xs,
      borderCurve: theme.borderCurve,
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
