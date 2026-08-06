import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs },
    /** Exactly one line box tall, so centring here *is* baseline alignment. */
    slot: { alignItems: "center", justifyContent: "center" },
    /** Right-aligned so a column of stacked amounts agrees on its decimal. */
    figure: { flexShrink: 1, textAlign: "right" },
  });
