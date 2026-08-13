import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * One rhythm for the whole form: `sectionGap` between blocks, owned by the
     * parent, so no block carries a bottom padding that stands in for a margin.
     */
    content: {
      gap: theme.layout.sectionGap,
    },
    /** Label over its control — the same `sm` gap `TextField` uses. */
    nameSection: {
      gap: theme.spacing.sm,
    },
    /** Preview tile beside the name field, one row, as in the reference. */
    nameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.layout.itemGap,
    },
    nameField: {
      flex: 1,
    },
    /** Label over its control — the same `sm` gap `TextField` uses. */
    iconSection: {
      gap: theme.spacing.sm,
    },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingVertical: theme.spacing.md,
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
    },
  });
