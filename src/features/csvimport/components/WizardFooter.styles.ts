import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    bar: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      /* No `paddingBottom` here: the bar composes it from the safe-area inset
         at render time, and a value set here would only be overridden. */
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    grow: {
      flex: 1,
    },
  });
