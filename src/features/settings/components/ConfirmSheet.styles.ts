import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    actions: {
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    action: {
      flex: 1,
    },
  });
