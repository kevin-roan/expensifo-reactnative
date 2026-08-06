import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * `sectionGap` between the preview, the fields, the currency group and the
     * icon grid — and it is also what puts the first block `xxl` under the
     * header (§3 rule 4), so no block sets a margin of its own.
     */
    content: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingBottom: theme.spacing.giant,
      gap: theme.layout.sectionGap,
    },
    /** Tile over its name — one unit, so `sm`. The section gap does the rest. */
    preview: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    /** Sibling field rows: `itemGap`, matching every other list in the app. */
    fields: {
      gap: theme.layout.itemGap,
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
