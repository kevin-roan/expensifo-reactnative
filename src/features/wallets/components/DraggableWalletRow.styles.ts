import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    handle: {
      paddingVertical: theme.spacing.sm,
      paddingRight: theme.spacing.xs,
      justifyContent: "center",
    },
  });
