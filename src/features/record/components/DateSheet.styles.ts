import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Month control, weekday rule and grid: siblings, spaced by the parent. */
    calendar: {
      gap: theme.spacing.sm,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    /** One calendar week — the weekday rule uses it too, so they share a rhythm. */
    week: {
      flexDirection: "row",
    },
    /**
     * Seven flexed cells, not seven percentage widths: `100 / 7` leaves a
     * fractional pixel per column that accumulates across the row, which
     * pushed the grid off the sheet's centre and out of line with its own
     * weekday header. Flex divides the row exactly.
     */
    cell: {
      flex: 1,
      aspectRatio: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    dayShape: {
      width: theme.layout.iconTile,
      height: theme.layout.iconTile,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.pill,
    },
    daySelected: {
      backgroundColor: theme.colors.inverseSurface,
    },
    dayToday: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
