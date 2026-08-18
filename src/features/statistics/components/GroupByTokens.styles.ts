import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    /**
     * A `body` line box is 22; `md` above and below carries the token to 46, so
     * the target is real rather than a slop that overlaps its neighbour's.
     */
    token: {
      justifyContent: "center",
      paddingVertical: theme.spacing.md,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
