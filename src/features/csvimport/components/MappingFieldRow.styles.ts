import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Caps a long header name so the row never pushes the chevron away. */
    value: {
      maxWidth: theme.spacing.giant * 2,
      alignItems: "flex-end",
    },
  });
