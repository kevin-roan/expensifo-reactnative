import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/**
 * The rhythm every wizard step shares. Stepping through the four screens must
 * move nothing but the content: same gutter (the `Screen` default), same gap
 * under the step header, same footer button geometry, same `giant` tail.
 */
export const createWizardStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      /** The first block clears the header by exactly one section gap. */
      gap: theme.layout.sectionGap,
      paddingBottom: theme.spacing.giant,
    },
    /** Siblings inside one block. */
    block: {
      gap: theme.layout.itemGap,
    },
    /** Both footer buttons split the bar evenly on every step. */
    action: {
      flex: 1,
    },
  });
