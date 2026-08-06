import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    /**
     * The shared skeleton: invariant gutter, `xxl` under the header, `itemGap`
     * between the row cards and a `giant` tail that clears the add button.
     */
    content: {
      flexGrow: 1,
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.itemGap,
    },
  });
