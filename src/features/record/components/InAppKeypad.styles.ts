import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The panel is full-bleed — it bleeds by exactly one gutter and re-pads by
     * one, so the keys start on the same column as the save button and every
     * field row above them, while the tint still runs edge to edge like a
     * system keyboard.
     */
    container: {
      flexDirection: "row",
      marginHorizontal: -theme.layout.screenPadding,
      paddingHorizontal: theme.layout.screenPadding,
      paddingVertical: theme.spacing.md,
      /** One token, both axes: this is the column gap, `column` is the row gap. */
      gap: theme.spacing.sm,
    },
    column: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    key: {
      flex: 1,
      /** Never below the 44pt touch minimum, whatever the scale preference is. */
      minHeight: theme.layout.iconTile,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    /**
     * Utility keys read as secondary through their border, not a second fill:
     * the fill is whatever the keypad-colour preference resolved to.
     */
    keySecondary: {
      borderColor: theme.colors.borderStrong,
    },
    keySubmit: {
      backgroundColor: theme.colors.inverseSurface,
      borderColor: theme.colors.inverseSurface,
    },
    keyDisabled: {
      opacity: theme.opacity.disabled,
    },
    /** The dismiss key takes the height of the two rows it closes the column on. */
    dismiss: {
      flex: 2,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
