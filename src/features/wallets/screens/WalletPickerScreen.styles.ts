import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** `sectionGap` puts the first block `xxl` under the header (§3 rule 4). */
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** `ListRow` carries its own `rowMinHeight`, so the rows sit flush. */
    list: {
      gap: theme.spacing.none,
    },
    /** Brings the bare checkbox up to the row height the list below uses. */
    selectAll: {
      minHeight: theme.layout.rowMinHeight,
      justifyContent: "center",
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      backgroundColor: theme.colors.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
  });
