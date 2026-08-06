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
    /**
     * Tick and balance share the trailing slot, as the wallet picker's rows do,
     * so every balance ends on the same edge whichever mode the sheet is in.
     */
    trailing: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      flexShrink: 0,
      gap: theme.spacing.sm,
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
