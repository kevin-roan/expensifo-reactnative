import type { ReactNode } from "react";
import { View } from "react-native";

import { useThemedStyles } from "@/theme";

import { createStyles } from "./ChartBlock.styles";

type ChartBlockProps = {
  /** The chart canvas. */
  children: ReactNode;
  /** Rendered under the canvas at a fixed `md` gap. */
  legend?: ReactNode;
  /** Centre a fixed-width canvas (the donut) instead of stretching it. */
  align?: "stretch" | "center";
};

/**
 * The frame every chart sits in, so no renderer picks its own surrounding
 * space: identical padding around the canvas, identical canvas → legend gap,
 * and the legend → next-section gap left to the parent's section rhythm.
 */
export function ChartBlock({ children, legend, align = "stretch" }: ChartBlockProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.root}>
      <View style={align === "center" ? styles.centered : null}>{children}</View>
      {legend}
    </View>
  );
}
