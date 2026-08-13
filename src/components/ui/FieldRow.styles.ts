import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** `ListRow.row`, to the pixel — the two share every grouped card. */
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      minHeight: theme.layout.rowMinHeight,
      paddingVertical: theme.spacing.md,
    },
    /** Label over value: the stacked-text step, as in `ListRow`'s body. */
    value: {
      flex: 1,
      gap: theme.layout.labelGap,
    },
    /**
     * The glyph between two columns takes no padding of its own — the row's
     * `md` gap already sits on both of its sides.
     */
    separator: {
      alignItems: "center",
      justifyContent: "center",
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
