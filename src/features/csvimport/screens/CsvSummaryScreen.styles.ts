import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      paddingBottom: theme.spacing.huge,
      gap: theme.layout.sectionGap,
    },
    success: {
      alignItems: "center",
      gap: theme.spacing.md,
      paddingTop: theme.spacing.xxxl,
    },
    tile: {
      width: theme.layout.iconTile + theme.spacing.xl,
      height: theme.layout.iconTile + theme.spacing.xl,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.inverseSurface,
    },
    copy: {
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.lg,
    },
    stats: {
      paddingHorizontal: theme.layout.cardPadding,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
    },
  });
