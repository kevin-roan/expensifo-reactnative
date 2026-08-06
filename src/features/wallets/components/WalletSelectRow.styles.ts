import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * Tick and balance share the trailing slot. The column never shrinks, so
     * every balance in the list ends on the same gutter — which is the whole
     * point of setting money in a mono face.
     */
    trailing: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      flexShrink: 0,
      gap: theme.spacing.sm,
    },
  });
