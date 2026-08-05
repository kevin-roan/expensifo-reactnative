import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    bar: {
      gap: theme.spacing.sm,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.md,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
      minHeight: theme.layout.headerHeight,
    },
    title: {
      flex: 1,
    },
    searchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    field: {
      flex: 1,
    },
    filter: {
      position: "relative",
    },
    /** The dot the reference paints on the filter button while filters apply. */
    dot: {
      position: "absolute",
      top: theme.spacing.xs,
      right: theme.spacing.xs,
      width: theme.spacing.sm,
      height: theme.spacing.sm,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.accent,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.background,
    },
  });
