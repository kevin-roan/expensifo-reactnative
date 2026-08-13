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
    /** Not yet reached. */
    segment: {
      flex: 1,
      height: theme.spacing.xs,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.surfaceAlt,
    },
    /** Behind the wizard: the accent's quiet wash, so progress is visible. */
    segmentDone: {
      backgroundColor: theme.colors.accentSoft,
    },
    segmentActive: {
      backgroundColor: theme.colors.accent,
    },
  });
