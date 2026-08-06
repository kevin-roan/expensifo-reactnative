import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** `sectionGap` puts the first block `xxl` under the header (§3 rule 4). */
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** Rows carry their own `rowMinHeight`, so they sit flush behind the rules. */
    list: {
      gap: theme.spacing.none,
    },
  });
