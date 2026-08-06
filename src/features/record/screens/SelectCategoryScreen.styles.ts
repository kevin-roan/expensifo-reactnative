import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    /** Breathe at the top under the header, run out at the bottom. */
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
  });
