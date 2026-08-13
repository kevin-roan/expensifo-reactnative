import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      gap: theme.layout.itemGap,
    },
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
