import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.xl,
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
    caret: {
      width: 2,
      height: theme.spacing.xxxl,
      borderRadius: theme.radius.xs,
      backgroundColor: theme.colors.text,
    },
  });
