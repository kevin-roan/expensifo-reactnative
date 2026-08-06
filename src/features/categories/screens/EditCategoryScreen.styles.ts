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
    /** Tile and its name are one unit — same tile→label gap as a grid cell. */
    preview: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    /** Field rows: uniform gap; each field owns its own label→input spacing. */
    form: {
      gap: theme.layout.itemGap,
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
