import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      gap: theme.spacing.md,
      borderColor: theme.colors.borderStrong,
    },
    heading: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
    },
    copy: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
