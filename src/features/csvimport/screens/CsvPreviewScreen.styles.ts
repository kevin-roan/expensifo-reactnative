import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      paddingBottom: theme.spacing.huge,
      gap: theme.layout.sectionGap,
    },
    caption: {
      paddingRight: theme.spacing.xl,
    },
    action: {
      flex: 1,
    },
  });
