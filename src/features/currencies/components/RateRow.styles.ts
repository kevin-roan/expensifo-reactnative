import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.rowMinHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.md,
    },
    body: { flex: 1, gap: theme.spacing.xxs },
    trailing: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
    pressed: { opacity: theme.opacity.pressed },
  });
