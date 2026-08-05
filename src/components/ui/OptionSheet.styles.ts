import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** Caps a long option set so the sheet never grows past the screen. */
    list: { maxHeight: theme.layout.tile.xl * 6 },
  });
