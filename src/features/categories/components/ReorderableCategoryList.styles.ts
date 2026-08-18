import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The tail is `useFabTail`'s, applied by the list itself. */
    content: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    canvas: {
      position: "relative",
    },
  });
