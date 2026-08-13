import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      width: "100%",
    },
    overlay: {
      position: "absolute",
      top: 0,
      right: 0,
      flexDirection: "row",
    },
    cell: {
      flex: 1,
      borderRadius: theme.radius.xs,
      borderCurve: theme.borderCurve,
    },
    cellSelected: {
      backgroundColor: theme.colors.surfaceSunken,
      opacity: theme.opacity.muted,
    },
  });
