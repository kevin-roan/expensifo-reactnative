import { Dimensions, StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    scroll: {
      maxHeight: Dimensions.get("window").height / 2,
    },
    content: {
      gap: theme.spacing.lg,
      paddingBottom: theme.spacing.sm,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
    },
    footerButton: {
      flex: 1,
    },
  });
