import { Dimensions, StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    scroll: {
      maxHeight: Dimensions.get("window").height / 2,
    },
    content: {
      paddingBottom: theme.spacing.sm,
    },
    check: {
      width: theme.iconSize.lg,
      height: theme.iconSize.lg,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.accent,
    },
    checkEmpty: {
      backgroundColor: "transparent",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    footer: {
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    footerButton: {
      flex: 1,
    },
  });
