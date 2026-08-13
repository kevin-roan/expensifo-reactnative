import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    ring: {
      borderRadius: theme.radius.pill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
      padding: theme.spacing.xxs,
      alignItems: "center",
      justifyContent: "center",
    },
    /** Beside a label in a sheet row. */
    sm: { width: theme.iconSize.md, height: theme.iconSize.md },
    /** In a settings row's trailing slot, where it stands alone. */
    md: { width: theme.iconSize.lg, height: theme.iconSize.lg },
    fill: { flex: 1, alignSelf: "stretch", borderRadius: theme.radius.pill },
  });
