import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /**
     * The trailing slot of a switch row. A native `Switch` measures taller than
     * a chevron — and taller again on Android — so left to itself it drives the
     * row height and a group of mixed rows comes out ragged. Fixing the slot to
     * the same edge as a leading tile hands the height back to the text block,
     * exactly as on a nav row: the row keeps its `md` vertical padding and the
     * switch is centred at its native size, never scaled down.
     */
    control: {
      height: theme.layout.tile.sm,
      alignItems: "flex-end",
      justifyContent: "center",
    },
  });
