import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      gap: theme.spacing.sm,
    },
    walletRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    walletLabel: {
      flex: 1,
    },
    statsRow: {
      flexDirection: "row",
      alignItems: "stretch",
      paddingTop: theme.spacing.xs,
    },
    stat: {
      flex: 1,
      alignItems: "center",
      gap: theme.spacing.xxs,
    },
    separator: {
      width: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
      marginVertical: theme.spacing.xs,
    },
  });
