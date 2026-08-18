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
      paddingBottom: theme.spacing.xs,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    cell: {
      width: `${100 / 7}%`,
      alignItems: "center",
      paddingVertical: theme.spacing.xxs,
    },
    /** The same 44pt shape `DateSheet` draws — and the 44pt minimum target. */
    dayShape: {
      width: theme.layout.iconTile,
      height: theme.layout.iconTile,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
    },
    dayInRange: {
      backgroundColor: theme.colors.surfaceAlt,
    },
    dayEdge: {
      backgroundColor: theme.colors.accent,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
    summary: {
      paddingTop: theme.spacing.sm,
    },
    footer: {
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    footerButton: {
      flex: 1,
    },
  });
