import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (_theme: Theme) =>
  StyleSheet.create({
    /** The gap comes from the grid metrics, so both axes carry the same one. */
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    /** Fixed box; the glyph is centred on its ink inside it. */
    cell: {
      alignItems: "center",
      justifyContent: "center",
    },
  });
