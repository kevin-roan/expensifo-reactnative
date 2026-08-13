import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * Fixed height, so mapped and unmapped rows scan as one column of controls;
     * both states always carry a label and a caption.
     */
    row: {
      flexDirection: "row",
      alignItems: "center",
      height: theme.layout.rowMinHeight + theme.spacing.lg,
      gap: theme.layout.itemGap,
    },
    label: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
    /**
     * The control never drops below the 44pt target, and it is capped so a long
     * header name cannot push the chevron off the row.
     */
    control: {
      minHeight: theme.layout.tile.md,
      maxWidth: theme.spacing.giant * 2,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    /** A chosen column reads as filled; an empty one stays an outline. */
    controlMapped: {
      backgroundColor: theme.colors.surfaceAlt,
      borderColor: theme.colors.surfaceAlt,
    },
    pressed: { opacity: theme.opacity.pressed },
  });
