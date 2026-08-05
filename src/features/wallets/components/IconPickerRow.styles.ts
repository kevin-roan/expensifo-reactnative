import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    section: {
      gap: theme.spacing.md,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.layout.itemGap,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
