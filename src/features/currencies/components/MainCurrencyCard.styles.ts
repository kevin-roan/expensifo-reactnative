import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    // Siblings inside the card sit on `itemGap`; the tile-to-text gap matches
    // the currency rows below so both read as one column system.
    card: { gap: theme.layout.itemGap },
    row: { flexDirection: "row", alignItems: "center", gap: theme.layout.itemGap },
    body: { flex: 1, gap: theme.spacing.sm },
    titleRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  });
