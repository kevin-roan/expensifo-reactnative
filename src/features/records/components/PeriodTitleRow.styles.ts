import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * No bottom margin: the space under this row belongs to the header block's
     * `gap`, so hiding or swapping the row cannot drift the rhythm.
     */
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    label: {
      flex: 1,
    },
  });
