import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    trailing: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    archived: {
      opacity: theme.opacity.muted,
    },
  });
