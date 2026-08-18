import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The sheet caps its own height against the window; this scroller only has
     * to agree to give way inside it. A `Dimensions.get` here would be read
     * once, at theme time, and so would not survive a rotation.
     */
    scroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    content: {
      gap: theme.spacing.lg,
      paddingBottom: theme.spacing.sm,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
    },
    footerButton: {
      flex: 1,
    },
  });
