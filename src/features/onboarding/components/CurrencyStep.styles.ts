import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Intro and picker are two blocks; `xxl` opens the first one. */
    body: {
      flex: 1,
      paddingTop: theme.spacing.xxl,
      gap: theme.layout.sectionGap,
    },
    /** Title and its caption are one unit, so `sm`. */
    intro: {
      gap: theme.spacing.sm,
    },
  });
