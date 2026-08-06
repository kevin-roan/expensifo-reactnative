import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The one break in the list. `sectionGap` above separates it from the
     * previous day group, `sm` below ties it to its own rows, and no
     * horizontal padding keeps it on the gutter the rows use.
     */
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      backgroundColor: theme.colors.background,
      paddingTop: theme.layout.sectionGap,
      paddingBottom: theme.spacing.sm,
    },
    /** Same width as a record's icon tile, so both text columns share an edge. */
    day: {
      width: theme.layout.tile.md,
    },
    labels: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
