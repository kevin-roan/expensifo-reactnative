import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    banner: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.sm,
      padding: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.surface,
    },
    /** A warning is louder by outline and weight, never by hue. */
    alert: {
      backgroundColor: theme.colors.surfaceAlt,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    body: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
  });
