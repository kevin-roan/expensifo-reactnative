import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    hero: {
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.xxxl,
      paddingHorizontal: theme.layout.screenPadding,
      borderBottomLeftRadius: theme.radius.xxl,
      borderBottomRightRadius: theme.radius.xxl,
      gap: theme.spacing.lg,
    },
    body: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: theme.spacing.sm,
      marginTop: theme.spacing.xs,
    },
  });
