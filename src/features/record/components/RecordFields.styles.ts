import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/**
 * Shared by every row of the record form, so the columns line up exactly.
 *
 * `row` deliberately mirrors `ListRow`: same minimum height, same vertical
 * padding, same gap to the leading slot — a row built here and a row built from
 * the design system sit in one rhythm inside the same group.
 */
export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      minHeight: theme.layout.rowMinHeight,
      paddingVertical: theme.spacing.md,
    },
    /** Icon gutter, the width of the `sm` `IconTile` the other rows carry. */
    leading: {
      width: theme.layout.tile.sm,
      height: theme.layout.tile.sm,
      alignItems: "center",
      justifyContent: "center",
    },
    /** Label over value, at the same label→value gap `ListRow` uses. */
    half: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
    separator: {
      paddingHorizontal: theme.spacing.xs,
    },
    trailing: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    /** A block of related rows. Spacing is the parent's gap, never padding. */
    section: {
      gap: theme.spacing.sm,
    },
    /** A field and whatever hangs off it — one unit, so one `sm`. */
    field: {
      gap: theme.spacing.sm,
    },
    suggestions: {
      gap: theme.spacing.sm,
    },
    suggestionRow: {
      minHeight: theme.layout.iconTile,
      justifyContent: "center",
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surface,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
