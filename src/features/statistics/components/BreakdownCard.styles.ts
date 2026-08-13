import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Unpadded so every row owns the same gutter and the dividers run edge to edge. */
    card: {
      overflow: "hidden",
      borderRadius: theme.radius.lg,
      borderCurve: theme.borderCurve,
    },
    row: {
      paddingHorizontal: theme.layout.cardPadding,
    },
  });
