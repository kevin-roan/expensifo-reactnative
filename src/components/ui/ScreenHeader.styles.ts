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
    body: { flex: 1, gap: theme.spacing.xxs },
    centered: { alignItems: "center" },
    right: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
    /** Balances the back button so a centred title stays centred. */
    spacer: { width: theme.layout.tile.md },
  });
