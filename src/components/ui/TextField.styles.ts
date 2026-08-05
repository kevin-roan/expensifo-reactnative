import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { gap: theme.spacing.sm },
    field: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.lg,
      gap: theme.spacing.sm,
      minHeight: theme.layout.fieldHeight,
    },
    input: { flex: 1, paddingVertical: 0, color: theme.colors.text },
  });
