import type { ReactNode } from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";

type CardProps = {
  children: ReactNode;
  variant?: "surface" | "outline" | "inverse" | "plain";
  padded?: boolean;
  radiusKey?: "sm" | "md" | "lg" | "xl" | "xxl";
  elevated?: "none" | "low" | "medium" | "high";
  onPress?: () => void;
  style?: ViewStyle;
};

export function Card({
  children,
  variant = "surface",
  padded = true,
  radiusKey = "lg",
  elevated = "none",
  onPress,
  style,
}: CardProps) {
  const theme = useTheme();

  const variantStyle: ViewStyle = {
    surface: { backgroundColor: theme.colors.surface },
    outline: {
      backgroundColor: theme.colors.background,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    inverse: { backgroundColor: theme.colors.inverseSurface },
    plain: { backgroundColor: "transparent" },
  }[variant];

  const composed: ViewStyle[] = [
    {
      borderRadius: theme.radius[radiusKey],
      borderCurve: theme.borderCurve,
      padding: padded ? theme.layout.cardPadding : 0,
    },
    variantStyle,
    theme.elevation[elevated] as ViewStyle,
    style as ViewStyle,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [...composed, pressed && { opacity: theme.opacity.pressed }]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={composed}>{children}</View>;
}
