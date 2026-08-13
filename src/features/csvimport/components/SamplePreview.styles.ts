import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    section: {
      gap: theme.spacing.md,
    },
    block: {
      gap: theme.spacing.sm,
    },
    table: {
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    /** The produced record is the emphasised half of the comparison. */
    tableStrong: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.borderStrong,
    },
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    label: {
      flex: 1,
    },
    value: {
      flex: 2,
      textAlign: "right",
    },
  });
