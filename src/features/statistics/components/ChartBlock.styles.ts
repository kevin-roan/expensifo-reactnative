import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * One rhythm for every chart on the screen: `sm` of air above and below the
     * canvas, `md` between the canvas and its legend. The gap to the next
     * section is the parent's `sectionGap` — never a margin here.
     */
    root: {
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    centered: {
      alignItems: "center",
    },
  });
