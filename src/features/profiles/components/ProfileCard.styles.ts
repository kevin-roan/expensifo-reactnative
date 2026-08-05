import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.lg,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
      alignItems: "flex-start",
    },
    badge: {
      marginTop: theme.spacing.xxs,
    },
  });
