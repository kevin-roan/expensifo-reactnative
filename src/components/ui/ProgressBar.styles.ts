import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    track: {
      height: theme.spacing.xs + theme.spacing.xxs,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.surfaceSunken,
      overflow: "hidden",
    },
    fill: {
      height: "100%",
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.accent,
    },
  });
