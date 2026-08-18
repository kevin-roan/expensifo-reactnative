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
  });
