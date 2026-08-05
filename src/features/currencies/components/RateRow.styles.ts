import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { gap: theme.spacing.xs, paddingVertical: theme.spacing.md },
    inputRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
    leading: { flexShrink: 1 },
    field: { flex: 1 },
  });
