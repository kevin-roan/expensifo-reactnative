import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  style?: ViewStyle;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  loading = false,
  iconLeft,
  iconRight,
  style,
}: ButtonProps) {
  const theme = useTheme();

  const heights = theme.layout.buttonHeight;
  const paddings = { sm: theme.spacing.lg, md: theme.spacing.xl, lg: theme.spacing.xxl } as const;

  const surfaces: Record<NonNullable<ButtonProps["variant"]>, ViewStyle> = {
    primary: { backgroundColor: theme.colors.accent },
    secondary: { backgroundColor: theme.colors.surfaceAlt },
    outline: {
      backgroundColor: "transparent",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderStrong,
    },
    ghost: { backgroundColor: "transparent" },
    destructive: {
      backgroundColor: "transparent",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.text,
    },
  };

  const labelTints: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary: theme.colors.onAccent,
    secondary: theme.colors.text,
    outline: theme.colors.text,
    ghost: theme.colors.textSecondary,
    destructive: theme.colors.text,
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      // The `sm` height is 40pt; the slop carries every size past 44.
      hitSlop={theme.layout.hitSlop}
      style={({ pressed }) => [
        styles.base,
        {
          height: heights[size],
          paddingHorizontal: paddings[size],
          borderRadius: theme.radius.pill,
          gap: theme.spacing.sm,
          alignSelf: fullWidth ? "stretch" : "flex-start",
        },
        surfaces[variant],
        pressed && { opacity: theme.opacity.pressed },
        disabled && { opacity: theme.opacity.disabled },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={labelTints[variant]} />
      ) : (
        <>
          {iconLeft ? <View>{iconLeft}</View> : null}
          <AppText variant="button" tint={labelTints[variant]}>
            {label}
          </AppText>
          {iconRight ? <View>{iconRight}</View> : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});
