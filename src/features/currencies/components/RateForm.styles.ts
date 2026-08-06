import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { gap: theme.layout.sectionGap },
    /** Header block and field are siblings inside the section. */
    section: { gap: theme.layout.itemGap },
    /** Overline and its explanatory line are one unit. */
    sectionHeader: { gap: theme.spacing.sm },
    /** Tabular digits, right-aligned — same column rule as the rates editor. */
    rateInput: { textAlign: "right" },
  });
