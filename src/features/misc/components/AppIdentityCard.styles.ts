import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

const MARK_SIZE = 96;

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      alignItems: "center",
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.xxxl,
    },
    mark: {
      width: MARK_SIZE,
      height: MARK_SIZE,
      borderRadius: theme.radius.xxl,
      backgroundColor: theme.colors.inverseSurface,
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
      ...theme.elevation.medium,
    },
    markDisc: {
      width: 30,
      height: 30,
      borderRadius: theme.radius.pill,
      borderWidth: 4,
      borderColor: theme.colors.inverseText,
    },
    markBar: {
      width: 44,
      height: 8,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.inverseText,
    },
    markBarShort: {
      width: 24,
      height: 8,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.inverseText,
      opacity: theme.opacity.muted,
    },
    copy: {
      alignItems: "center",
      gap: theme.spacing.xxs,
    },
  });
