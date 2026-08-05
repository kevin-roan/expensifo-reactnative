import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: theme.spacing.sm,
    },
    week: {
      flexDirection: "row",
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    cell: {
      width: `${100 / 7}%`,
      aspectRatio: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    dayShape: {
      width: theme.layout.iconTile,
      height: theme.layout.iconTile,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.pill,
    },
    daySelected: {
      backgroundColor: theme.colors.inverseSurface,
    },
    dayToday: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: theme.spacing.sm,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
