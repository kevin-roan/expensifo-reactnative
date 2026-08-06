import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** One gap token, both axes — a grid with two rhythms reads as a mistake. */
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.layout.itemGap,
    },
  });
