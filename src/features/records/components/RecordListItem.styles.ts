import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radius.md,
    },
    rowSelected: {
      backgroundColor: theme.colors.surfaceAlt,
    },
    /** A projected recurrence: visible, dimmed, and not interactive. */
    rowFuture: {
      opacity: theme.opacity.disabled,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    tagRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.xs,
      paddingTop: theme.spacing.xxs,
    },
    trailing: {
      alignItems: "flex-end",
      gap: theme.spacing.xxs,
    },
    amount: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    check: {
      width: theme.layout.iconTile,
      height: theme.layout.iconTile,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.accent,
    },
    checkEmpty: {
      backgroundColor: "transparent",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
  });
