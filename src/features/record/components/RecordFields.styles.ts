import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/**
 * What is left of the record form's own styling.
 *
 * Row geometry — the leading tile, the label-over-value column, the gap between
 * two columns — belongs to `FieldRow` in the design system, so every row of
 * this form and every `ListRow` beside it share one rhythm. Only what is
 * genuinely local to the editor lives here.
 */
export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Chips fill the row's content column and wrap inside it. */
    chips: {
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    /** A row and whatever hangs under it — one unit, so one `sm`. */
    section: {
      gap: theme.spacing.sm,
    },
    /** A field and its autocomplete list — the same `sm`. */
    field: {
      gap: theme.spacing.sm,
    },
    /** The suggestion block: its caption and the chips it introduces. */
    suggestions: {
      gap: theme.spacing.sm,
    },
    /**
     * An autocomplete row reads as an outlined field, not a filled tile: it is
     * offered beneath a `TextField` and takes that field's radius and hairline
     * so the two read as one control.
     */
    suggestionRow: {
      minHeight: theme.layout.tile.md,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
