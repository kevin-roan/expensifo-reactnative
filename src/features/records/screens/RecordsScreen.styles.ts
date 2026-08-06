import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    body: {
      flex: 1,
    },
    /**
     * The first block under the header opens at `sectionGap`. Nothing below it:
     * the first day group brings its own `sectionGap`, so the two never stack.
     */
    listHeader: {
      paddingTop: theme.layout.sectionGap,
    },
    /**
     * The tail clears the floating add button — `fabSize` plus the `xl` it is
     * offset from the bottom — and then runs out in `giant`, so the last row is
     * never trapped under the FAB or the tab bar.
     */
    listContent: {
      paddingBottom: theme.layout.fabSize + theme.spacing.xl + theme.spacing.giant,
    },
  });
