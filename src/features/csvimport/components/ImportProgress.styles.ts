import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    wrapper: {
      gap: theme.layout.itemGap,
      paddingVertical: theme.spacing.xxl,
    },
  });
