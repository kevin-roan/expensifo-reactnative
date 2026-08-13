import type { ReactNode } from "react";
import { Platform, StyleSheet, View, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";

import { useTheme } from "@/theme";

type SurfaceProps = {
  children: ReactNode;
  /** iOS renders a real blur; Android falls back to a flat opaque surface. */
  intensity?: "light" | "medium" | "heavy";
  radiusKey?: "sm" | "md" | "lg" | "xl" | "xxl" | "pill";
  style?: ViewStyle;
};

/**
 * Frosted panel. Blur is an iOS-only affordance by design — Android keeps
 * a stable, opaque surface so scrolling never gets expensive.
 */
export function Surface({
  children,
  intensity = "medium",
  radiusKey = "lg",
  style,
}: SurfaceProps) {
  const theme = useTheme();
  const borderRadius = theme.radius[radiusKey];
  // A pill is already a semicircle — the continuous curve only applies to a
  // real corner, so it is left off there.
  const borderCurve = radiusKey === "pill" ? "circular" : theme.borderCurve;

  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={theme.blur[intensity]}
        tint={theme.isDark ? "dark" : "light"}
        style={[
          styles.base,
          { borderRadius, borderCurve, borderColor: theme.colors.border },
          style,
        ]}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        styles.base,
        {
          borderRadius,
          borderCurve,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
  },
});
