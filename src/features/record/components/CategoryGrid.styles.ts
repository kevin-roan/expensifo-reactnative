import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      rowGap: theme.spacing.xl,
      columnGap: theme.layout.itemGap,
    },
  });
