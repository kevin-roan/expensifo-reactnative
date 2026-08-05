import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.lg,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    stroke: {
      width: 18,
      height: 0,
      borderTopWidth: 2,
      borderTopColor: theme.colors.text,
    },
    dashed: {
      borderStyle: "dashed",
      borderTopColor: theme.colors.textTertiary,
    },
  });
