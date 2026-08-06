import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * Tick and balance share the trailing slot. The column never shrinks, so
     * every balance in the sheet ends on the same edge and the mono digits
     * stack in one true column.
     */
    trailing: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      flexShrink: 0,
      gap: theme.spacing.sm,
    },
  });
