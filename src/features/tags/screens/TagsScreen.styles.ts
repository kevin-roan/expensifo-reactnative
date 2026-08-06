import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: theme.layout.screenPadding,
    },
    /**
     * The list skeleton every other screen uses: the invariant gutter, `xxl`
     * under the header and a `giant` tail. Rows carry their own padding and sit
     * flush, so the rhythm comes from the row height rather than a gap.
     */
    content: {
      flexGrow: 1,
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.giant,
    },
  });
