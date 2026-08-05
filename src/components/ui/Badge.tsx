import { StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";

type BadgeProps = {
  label: string;
  variant?: "solid" | "soft" | "outline";
  style?: ViewStyle;
};

export function Badge({ label, variant = "soft", style }: BadgeProps) {
  const theme = useTheme();

  const surfaces: Record<NonNullable<BadgeProps["variant"]>, ViewStyle> = {
    solid: { backgroundColor: theme.colors.accent },
    soft: { backgroundColor: theme.colors.surfaceAlt },
    outline: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
  };

  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: 3,
        },
        surfaces[variant],
        style,
      ]}
    >
      <AppText
        variant="caption"
        tint={variant === "solid" ? theme.colors.onAccent : theme.colors.textSecondary}
      >
        {label}
      </AppText>
    </View>
  );
}
