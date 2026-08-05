import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.giant,
    },
    group: {
      marginBottom: theme.layout.sectionGap,
    },
    empty: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: theme.layout.screenPadding,
    },
  });
