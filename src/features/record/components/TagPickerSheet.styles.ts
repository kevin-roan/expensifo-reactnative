import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The field, the chips and the empty note are sibling blocks. */
    container: {
      gap: theme.layout.itemGap,
    },
    /**
     * No bottom padding: the space under the chips is the sheet's gap to its
     * footer, and paying for it twice drifts the moment the list is empty.
     */
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
  });
