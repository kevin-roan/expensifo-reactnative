import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The gap comes from the grid metrics, so both axes carry the same one. */
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    /** Tile over its name — one unit, so the `sm` step inside a fixed cell. */
    cell: {
      flex: 1,
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
