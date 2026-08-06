import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    scroll: { flex: 1 },
    /**
     * Intro · fields · icon grid are three blocks on `sectionGap`, opening at
     * `xxl` under the step indicator. The tail is `xxl` rather than `giant`:
     * there is no tab bar or FAB here, only the pinned footer.
     */
    content: {
      paddingTop: theme.spacing.xxl,
      paddingBottom: theme.spacing.xxl,
      gap: theme.layout.sectionGap,
    },
    /** Title and its caption are one unit, so `sm`. */
    intro: {
      gap: theme.spacing.sm,
    },
    /** Sibling field rows: `itemGap`, as every other form in the app. */
    fields: {
      gap: theme.layout.itemGap,
    },
  });
