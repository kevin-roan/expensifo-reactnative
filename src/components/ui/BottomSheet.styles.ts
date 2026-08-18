import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    fill: { flex: 1 },
    scrim: { flex: 1, backgroundColor: theme.colors.overlay },
    /**
     * The one sheet padding: the screen gutter on both edges, and `xxl` between
     * the grabber and the first control. Every sheet in the app composes this
     * one, so no sheet adds padding of its own.
     */
    sheet: {
      backgroundColor: theme.colors.backgroundElevated,
      borderTopLeftRadius: theme.radius.xxl,
      borderTopRightRadius: theme.radius.xxl,
      borderCurve: theme.borderCurve,
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.sm,
      gap: theme.layout.sectionGap,
    },
    grabber: {
      width: theme.spacing.huge,
      height: theme.spacing.xs,
      borderRadius: theme.radius.pill,
      alignSelf: "center",
      backgroundColor: theme.colors.borderStrong,
    },
    /** Title and its rule are one unit. */
    header: { gap: theme.spacing.sm },
    /**
     * The only part of the sheet that gives way once the cap is hit. `flexGrow`
     * stays 0 so a short sheet is still only as tall as its content.
     */
    body: { flexGrow: 0, flexShrink: 1 },
    /** Carries the sheet's own gap, so a multi-child body keeps its rhythm. */
    bodyContent: { gap: theme.layout.sectionGap },
  });
