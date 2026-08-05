import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      paddingBottom: theme.spacing.giant,
    },
    sheet: {
      marginTop: -theme.spacing.xxl,
      paddingTop: theme.spacing.xxl,
      paddingHorizontal: theme.layout.screenPadding,
      borderTopLeftRadius: theme.radius.xxl,
      borderTopRightRadius: theme.radius.xxl,
      backgroundColor: theme.colors.background,
      gap: theme.layout.sectionGap,
    },
  });
