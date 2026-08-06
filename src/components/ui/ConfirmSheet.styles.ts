import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** No padding of its own — the sheet owns the one sheet padding. */
    content: {
      alignItems: "center",
      gap: theme.layout.itemGap,
    },
    /** Title and its body copy are one unit. */
    text: { alignSelf: "stretch", gap: theme.spacing.sm },
    tile: {
      width: theme.layout.tile.md,
      height: theme.layout.tile.md,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceSunken,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    actions: {
      flexDirection: "row",
      gap: theme.layout.itemGap,
      alignSelf: "stretch",
    },
    action: { flex: 1 },
  });
