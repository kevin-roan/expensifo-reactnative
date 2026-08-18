import type { ReactNode } from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: ReactNode;
  size?: "sm" | "md";
  style?: ViewStyle;
};

export function Chip({ label, selected = false, onPress, icon, size = "md", style }: ChipProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      // A chip is shorter than 44pt by design; the slop makes the target legal
      // without inflating the pill.
      hitSlop={theme.layout.hitSlop}
      style={({ pressed }) => [
        styles.base,
        {
          borderRadius: theme.radius.pill,
          gap: theme.spacing.xs,
          minHeight: size === "sm" ? theme.layout.iconButton.sm : theme.layout.tile.sm,
          paddingHorizontal: size === "sm" ? theme.spacing.md : theme.spacing.lg,
          paddingVertical: size === "sm" ? theme.spacing.xs : theme.spacing.sm,
          backgroundColor: selected ? theme.colors.accent : theme.colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: selected ? theme.colors.accent : theme.colors.border,
        },
        pressed && { opacity: theme.opacity.pressed },
        style,
      ]}
    >
      {icon}
      <AppText
        variant={size === "sm" ? "caption" : "label"}
        tint={selected ? theme.colors.onAccent : theme.colors.textSecondary}
        // A chip labels a tag or a category — the user's own words. Without
        // this the pill sizes to the text and runs past the row that holds it.
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
});
