import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      /** Breathe at the top under the header, run out in a `giant` tail. */
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** Header, list and action are one unit; `SectionHeader` adds no margin. */
    section: {
      gap: theme.layout.itemGap,
    },
  });
