import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.md,
    },
    /** One unit: `sm`, as every other row's body. */
    body: { flex: 1, gap: theme.spacing.sm },
    titleRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
    /**
     * The rate keeps its intrinsic width and sits against the row's trailing
     * edge; tabular mono then puts every decimal point in one column.
     */
    rate: { flexShrink: 0 },
    /**
     * Reserved whether or not the row is ticked, so selecting one row cannot
     * reflow the column beside it or change the row's height.
     */
    check: {
      width: theme.iconSize.md,
      height: theme.iconSize.md,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    pressed: { opacity: theme.opacity.pressed },
  });
