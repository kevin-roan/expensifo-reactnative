import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    list: { gap: theme.spacing.xs },
    disabled: { opacity: theme.opacity.disabled },
  });
