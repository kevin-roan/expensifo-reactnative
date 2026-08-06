import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Title and its progress meter are one unit. */
    header: {
      gap: theme.spacing.sm,
    },
  });
