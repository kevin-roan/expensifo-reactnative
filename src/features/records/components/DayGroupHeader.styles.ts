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
    /**
     * Exactly the record row's leading `IconTile size="sm"`, so the weekday
     * column here and every record title below it start on the same x. It was
     * `tile.md`, which is not the tile the rows actually use — the header sat
     * 8pt out of line with its own group.
     */
    day: {
      width: theme.layout.tile.sm,
    },
    labels: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
