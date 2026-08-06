import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The height and padding live on the outer row so every row measures the
     * same whether or not it carries a schedule line, and the delete button is
     * centred against that same box.
     */
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.md,
    },
    main: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: theme.layout.itemGap,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
    /** Title over its schedule line — one unit, so `sm`. */
    body: {
      flex: 1,
      gap: theme.spacing.sm,
      justifyContent: "center",
    },
    /** Mono amounts right-align, so the digits stack in a true column. */
    amount: {
      flexShrink: 0,
      alignItems: "flex-end",
    },
  });
