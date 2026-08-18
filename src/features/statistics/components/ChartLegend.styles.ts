import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** One key per line, so a long label truncates instead of reflowing. */
    stack: {
      gap: theme.spacing.sm,
    },
    /** Two or three keys that always fit — centred under the canvas. */
    inline: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: theme.spacing.lg,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    /**
     * A legend row that selects a slice is a control, so it is padded up to the
     * 44pt minimum. A caption line box is 16 tall — hitSlop alone cannot reach
     * it, and the rows sit only `sm` apart, so their slop would overlap.
     */
    control: {
      minHeight: theme.layout.tile.md,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
    label: {
      flex: 1,
    },
    /**
     * Inline keys are centred, so the label may not claim the row — but it must
     * still be allowed to give way, or `numberOfLines` has no width to truncate
     * against and a long key runs past the card.
     */
    labelInline: {
      flexShrink: 1,
    },
    swatch: {
      width: theme.spacing.md,
      height: theme.spacing.md,
      borderRadius: theme.radius.xs,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.accent,
    },
    muted: {
      backgroundColor: theme.colors.textDisabled,
    },
    /** The figures column: mono, tabular, right-aligned across every row. */
    value: {
      textAlign: "right",
    },
  });
