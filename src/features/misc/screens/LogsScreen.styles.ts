import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    list: {
      gap: theme.layout.itemGap,
    },
    /** One log line: level and time above the message, card-padded. */
    row: {
      gap: theme.spacing.sm,
      padding: theme.layout.cardPadding,
      borderRadius: theme.radius.lg,
      borderCurve: theme.borderCurve,
      backgroundColor: theme.colors.surface,
    },
    rowHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.sm,
    },
  });
