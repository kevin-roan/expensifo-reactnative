import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The form's blocks — the name field, the grouped field card, the tag
     * suggestions, the note — are separated by `sectionGap`, the same step the
     * screen puts between the amount hero and this list. A tighter gap here
     * would make the card look like it belonged to the field above it.
     */
    container: {
      gap: theme.layout.sectionGap,
    },
    note: {
      minHeight: theme.layout.noteMinHeight,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.md,
      textAlignVertical: "top",
    },
  });
