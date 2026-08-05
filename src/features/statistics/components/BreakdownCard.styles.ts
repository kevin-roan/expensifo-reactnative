import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      overflow: "hidden",
      borderRadius: theme.radius.lg,
    },
    viewAll: {
      paddingHorizontal: theme.layout.cardPadding,
    },
  });
