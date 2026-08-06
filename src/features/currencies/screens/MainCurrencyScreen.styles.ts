import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Header · intro · picker are three blocks, so all on `sectionGap`. */
    content: { gap: theme.layout.sectionGap, paddingBottom: theme.spacing.xl },
  });
