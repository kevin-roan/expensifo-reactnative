import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: { gap: theme.spacing.md },
    footer: { flexDirection: "row", gap: theme.spacing.md },
    action: { flex: 1 },
  });
