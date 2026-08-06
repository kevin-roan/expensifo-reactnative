import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Two units — the wallet row and the stats — one `itemGap` apart. */
    card: {
      gap: theme.layout.itemGap,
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
    /** The card's `gap` owns the space above; the row adds none of its own. */
    statsRow: {
      flexDirection: "row",
      alignItems: "stretch",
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
