import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * No horizontal padding: the row sits on the screen gutter, so the icon
     * tile, the title stack and the amount line up with the day header and the
     * summary card above them. Vertical padding is the only inter-row space —
     * a list item never carries a margin.
     */
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
    },
    rowSelected: {
      backgroundColor: theme.colors.surfaceAlt,
    },
    /** A projected recurrence: visible, dimmed, and not interactive. */
    rowFuture: {
      opacity: theme.opacity.disabled,
    },
    /** A title and its meta line are one unit: `sm`, as every other row's body. */
    body: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    tagRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.xs,
    },
    /**
     * Never shrinks, always right-aligned: with the mono, tabular amount face
     * this makes the amounts a true column down the whole list.
     */
    trailing: {
      flexShrink: 0,
      alignItems: "flex-end",
      gap: theme.spacing.xxs,
    },
    amount: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    /** Exactly the leading `IconTile size="sm"` it replaces, so the row never
     * shifts as select mode turns on. */
    check: {
      width: theme.layout.tile.sm,
      height: theme.layout.tile.sm,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.accent,
    },
    checkEmpty: {
      backgroundColor: "transparent",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
  });
