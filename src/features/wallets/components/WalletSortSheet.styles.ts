import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * A list group, not a stack of cards: `ListRow` already carries
     * `rowMinHeight` and its own `md` padding, so the rows sit flush and the
     * sheet keeps the row rhythm every other list in the app has. The sheet's
     * own `xl` gutter and the gap to the Apply button come from `BottomSheet`.
     */
    list: {
      gap: theme.spacing.none,
    },
  });
