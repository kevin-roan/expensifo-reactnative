import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Same shell as the breakdown card, so the two lists share one rhythm. */
    card: {
      overflow: "hidden",
      borderRadius: theme.radius.lg,
    },
    row: {
      paddingHorizontal: theme.layout.cardPadding,
    },
  });
