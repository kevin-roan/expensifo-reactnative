import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      alignItems: "center",
      justifyContent: "center",
    },
    /**
     * Horizontal padding is set by the renderer from the ring thickness, so the
     * copy is inset from the arc rather than from an assumed ring width.
     */
    center: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
    },
  });
