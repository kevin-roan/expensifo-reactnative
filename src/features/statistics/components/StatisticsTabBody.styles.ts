import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

/** Shared by both tab bodies so the two read as the same screen. */
export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Major blocks: overview, chart block, the grouped list. */
    section: {
      gap: theme.layout.sectionGap,
    },
    /** The group-by control belongs to the list it drives, so `itemGap`. */
    group: {
      gap: theme.layout.itemGap,
    },
  });
