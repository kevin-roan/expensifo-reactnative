import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/** The reorder list positions rows absolutely, so the height is shared. */
export const walletRowHeight = (theme: Theme): number =>
  theme.layout.rowMinHeight + theme.spacing.md;

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      height: walletRowHeight(theme),
      backgroundColor: theme.colors.background,
    },
    pressed: { opacity: theme.opacity.pressed },
    body: { flex: 1, gap: theme.spacing.xxs },
  });
