import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Label over its control — the same `sm` gap `TextField` uses. */
    section: {
      gap: theme.spacing.sm,
    },
    /**
     * `rowGap` and `columnGap` are stated separately so the grid is square in
     * both axes no matter how the tiles wrap — `itemGap` between cells, per
     * DESIGN.md §10.
     */
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      rowGap: theme.layout.itemGap,
      columnGap: theme.layout.itemGap,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
