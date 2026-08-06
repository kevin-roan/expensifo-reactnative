import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Glyph, copy and action are three blocks: the section step between them. */
    wrapper: {
      alignItems: "center",
      justifyContent: "center",
      gap: theme.layout.sectionGap,
      padding: theme.spacing.xxl,
    },
    /** Title and its description are one unit. */
    text: { alignSelf: "stretch", gap: theme.spacing.sm },
  });
