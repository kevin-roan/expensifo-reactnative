import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.xl,
    },
    fieldContainer: {
      paddingVertical: theme.spacing.lg,
    },
    amountRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
    },
    symbol: {
      paddingTop: theme.spacing.sm,
    },
    signBox: {
      width: theme.iconSize.xl,
      height: theme.iconSize.xl,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.xs,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    caret: {
      width: theme.spacing.xxs,
      height: theme.spacing.xxxl,
      borderRadius: theme.radius.xs,
      backgroundColor: theme.colors.text,
    },
  });
