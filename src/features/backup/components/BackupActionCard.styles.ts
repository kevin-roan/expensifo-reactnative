import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      padding: 0,
      overflow: "hidden",
    },
    gradient: {
      padding: theme.spacing.xl,
      gap: theme.spacing.md,
    },
    tile: {
      width: theme.layout.iconTile + theme.spacing.sm,
      height: theme.layout.iconTile + theme.spacing.sm,
      borderRadius: theme.radius.md,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceAlt,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    action: {
      marginTop: theme.spacing.sm,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
      marginTop: theme.spacing.md,
      paddingHorizontal: theme.spacing.xxs,
    },
  });
