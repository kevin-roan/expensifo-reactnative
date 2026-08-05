import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      gap: theme.layout.sectionGap,
    },
    header: {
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
  });
