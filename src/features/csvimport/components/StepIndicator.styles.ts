import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** No trailing padding: the gap below belongs to the screen, not to this. */
    container: {
      gap: theme.spacing.sm,
    },
    track: {
      flexDirection: "row",
      gap: theme.spacing.xs,
    },
    segment: {
      flex: 1,
      height: theme.spacing.xs,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.surfaceAlt,
    },
    segmentActive: {
      backgroundColor: theme.colors.accent,
    },
  });
