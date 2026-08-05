import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    grid: {
      flex: 3,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    key: {
      flexGrow: 1,
      flexBasis: "28%",
      height: 52,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    operatorColumn: {
      flex: 1,
      gap: theme.spacing.sm,
    },
    operatorKey: {
      flex: 1,
      minHeight: 52,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surfaceAlt,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
  });
