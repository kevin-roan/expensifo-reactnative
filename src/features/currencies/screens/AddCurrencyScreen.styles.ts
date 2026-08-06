import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Header to picker/form on `sectionGap`, as on every currency screen. */
    content: { gap: theme.layout.sectionGap, paddingBottom: theme.spacing.xl },
    formContent: { paddingBottom: theme.spacing.giant },
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
  });
