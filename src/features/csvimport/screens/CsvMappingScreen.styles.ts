import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      paddingBottom: theme.spacing.huge,
      gap: theme.layout.sectionGap,
    },
    block: {
      gap: theme.spacing.md,
    },
    action: {
      flex: 1,
    },
  });
