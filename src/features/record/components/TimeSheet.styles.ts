import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The readout and the two pickers are sibling blocks of the sheet. */
    container: {
      gap: theme.layout.itemGap,
    },
    /** Hour beside minute, each taking half the sheet's width. */
    wheels: {
      flexDirection: "row",
      gap: theme.spacing.md,
    },
  });
