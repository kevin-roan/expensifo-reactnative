import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (_theme: Theme) =>
  StyleSheet.create({
    root: {
      width: "100%",
      justifyContent: "center",
    },
  });
