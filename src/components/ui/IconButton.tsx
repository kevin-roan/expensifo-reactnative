import type { ReactNode } from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";

type IconButtonProps = {
  children: ReactNode;
  onPress?: () => void;
  variant?: "surface" | "outline" | "inverse" | "plain";
  size?: "sm" | "md" | "lg";
  round?: boolean;
  disabled?: boolean;
  /**
   * What the button is called out loud. An icon-only control carries no text
   * for a screen reader to read, so this is how it is named at all.
   */
  accessibilityLabel?: string;
  style?: ViewStyle;
};

export function IconButton({
  children,
  onPress,
  variant = "surface",
  size = "md",
  round = true,
  disabled = false,
  accessibilityLabel,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  const dimensions = theme.layout.iconButton;
  const dimension = dimensions[size];

  const surfaces: Record<NonNullable<IconButtonProps["variant"]>, ViewStyle> = {
    surface: { backgroundColor: theme.colors.surface },
    outline: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    inverse: { backgroundColor: theme.colors.inverseSurface },
    plain: { backgroundColor: "transparent" },
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      hitSlop={theme.layout.hitSlop}
      style={({ pressed }) => [
        styles.base,
        {
          width: dimension,
          height: dimension,
          borderRadius: round ? theme.radius.pill : theme.radius.md,
          borderCurve: round ? "circular" : theme.borderCurve,
        },
        surfaces[variant],
        pressed && { opacity: theme.opacity.pressed },
        disabled && { opacity: theme.opacity.disabled },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
});
