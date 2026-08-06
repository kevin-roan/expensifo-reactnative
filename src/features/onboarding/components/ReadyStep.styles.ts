import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Mark · words · summary: three blocks on `sectionGap`, opening at `xxl`. */
    body: {
      flex: 1,
      justifyContent: "center",
      paddingTop: theme.spacing.xxl,
      gap: theme.layout.sectionGap,
    },
    mark: {
      width: theme.layout.tile.xl,
      height: theme.layout.tile.xl,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.inverseSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    words: {
      gap: theme.layout.itemGap,
    },
    /** Overline and heading are one unit, so `sm`. */
    title: {
      gap: theme.spacing.sm,
    },
    /** One flat tonal step off the background — no gradient, no shadow. */
    summary: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      paddingHorizontal: theme.layout.cardPadding,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.layout.itemGap,
      paddingVertical: theme.spacing.md,
    },
    /** The value gives way first when a currency name runs long. */
    value: {
      flexShrink: 1,
      textAlign: "right",
    },
  });
