import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      gap: theme.layout.sectionGap,
    },
    /**
     * No top padding: the gap under the step header is the screen's, so the
     * finished state starts exactly where every other step's content does.
     */
    header: {
      alignItems: "center",
      gap: theme.layout.itemGap,
    },
    /** Title and its caption are a single unit. */
    text: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    tile: {
      width: theme.layout.tile.xl,
      height: theme.layout.tile.xl,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.inverseSurface,
    },
  });
