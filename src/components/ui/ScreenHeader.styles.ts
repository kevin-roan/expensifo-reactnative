import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: theme.layout.headerHeight,
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    /** Title over its subtitle — the stacked-text step, as in every row. */
    body: { flex: 1, gap: theme.layout.labelGap },
    centered: { alignItems: "center" },
    right: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
    /**
     * The iOS native header floats over the screen, so the content it would
     * cover reserves its bar here. The status bar is already accounted for by
     * `Screen`'s top safe-area edge, so only the bar itself is claimed.
     */
    nativeSpacer: { height: theme.layout.nativeHeaderHeight },
    /** Title over subtitle, inside the native bar's centre slot. */
    nativeTitle: { alignItems: "center", gap: theme.layout.labelGap },
    /** Balances the back button — its exact edge, so the title stays centred. */
    spacer: { width: theme.layout.iconButton.md },
  });
