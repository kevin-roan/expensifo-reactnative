import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Same `sectionGap` opening as a day group; the gutter comes from `Screen`. */
    wrapper: {
      paddingTop: theme.layout.sectionGap,
      alignItems: "center",
      gap: theme.spacing.md,
    },
    /** Drop the component's own gutter — this list already has one. */
    empty: {
      paddingHorizontal: theme.spacing.none,
      paddingVertical: theme.spacing.none,
    },
  });
