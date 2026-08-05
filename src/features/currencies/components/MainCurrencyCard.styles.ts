import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: { gap: theme.spacing.lg },
    row: { flexDirection: "row", alignItems: "center", gap: theme.spacing.lg },
    body: { flex: 1, gap: theme.spacing.xs },
    titleRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  });
