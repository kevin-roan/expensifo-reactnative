import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/** Shared by every row of the record form, so the columns line up exactly. */
export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      minHeight: theme.layout.rowMinHeight,
      paddingVertical: theme.spacing.sm,
    },
    /** Icon gutter, the width of an `IconTile` so every row aligns. */
    leading: {
      width: theme.layout.iconTile,
      alignItems: "center",
    },
    half: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
    separator: {
      paddingHorizontal: theme.spacing.xs,
    },
    trailing: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    section: {
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
    },
    suggestions: {
      gap: theme.spacing.xs,
      paddingTop: theme.spacing.xs,
    },
    suggestionRow: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surface,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
