import type { ReactNode } from "react";
import type { ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "@/theme";

type GradientViewProps = {
  children?: ReactNode;
  preset?: "hero" | "card" | "fade" | "sheen";
  /** Diagonal by default; vertical reads calmer for full-bleed headers. */
  direction?: "vertical" | "diagonal";
  style?: ViewStyle;
};

export function GradientView({
  children,
  preset = "card",
  direction = "diagonal",
  style,
}: GradientViewProps) {
  const theme = useTheme();
  const colors = theme.gradients[preset];

  return (
    <LinearGradient
      colors={colors as unknown as readonly [string, string, ...string[]]}
      start={{ x: 0, y: 0 }}
      end={direction === "vertical" ? { x: 0, y: 1 } : { x: 1, y: 1 }}
      style={style}
    >
      {children}
    </LinearGradient>
  );
}
