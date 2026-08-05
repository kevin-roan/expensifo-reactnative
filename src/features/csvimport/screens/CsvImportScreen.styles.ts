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
    /** Tall enough that a pasted statement is readable while it is edited. */
    paste: {
      minHeight: theme.spacing.giant * 3,
      textAlignVertical: "top",
    },
    action: {
      flex: 1,
    },
  });
