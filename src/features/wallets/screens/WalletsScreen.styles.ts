import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.spacing.lg,
    },
    balanceBlock: {
      paddingTop: theme.spacing.md,
      gap: theme.spacing.xxs,
    },
    filterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xxs,
    },
    list: {
      gap: theme.spacing.xxs,
    },
  });
