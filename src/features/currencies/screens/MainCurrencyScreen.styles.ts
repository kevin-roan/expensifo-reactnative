import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: { gap: theme.spacing.lg, paddingBottom: theme.spacing.lg },
  });
