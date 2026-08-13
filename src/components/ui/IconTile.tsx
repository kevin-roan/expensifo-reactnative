import { createElement } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { getIcon, type IconName } from "./icons";

type IconTileProps = {
  name: IconName | string;
  size?: "sm" | "md" | "lg";
  variant?: "surface" | "outline" | "inverse";
  shape?: "circle" | "squircle";
  style?: ViewStyle;
};

/** The tonal equivalent of the per-category coloured bubbles in the refs. */
export function IconTile({
  name,
  size = "md",
  variant = "surface",
  shape = "squircle",
  style,
}: IconTileProps) {
  const theme = useTheme();

  const dimensions = theme.layout.tile;
  const glyphs = { sm: theme.iconSize.sm, md: theme.iconSize.md, lg: theme.iconSize.lg } as const;
  const dimension = dimensions[size];

  const surfaces: Record<NonNullable<IconTileProps["variant"]>, ViewStyle> = {
    surface: { backgroundColor: theme.colors.surfaceAlt },
    outline: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    inverse: { backgroundColor: theme.colors.inverseSurface },
  };

  const glyphColor =
    variant === "inverse" ? theme.colors.inverseText : theme.colors.icon;

  return (
    <View
      style={[
        styles.tile,
        {
          width: dimension,
          height: dimension,
          borderRadius: shape === "circle" ? theme.radius.pill : theme.radius.md,
          // A squircle is exactly what the continuous curve draws; a circle
          // is already one, so it keeps the default.
          borderCurve: shape === "circle" ? "circular" : theme.borderCurve,
        },
        surfaces[variant],
        style,
      ]}
    >
      {/* The glyph is looked up in a constant registry, so it is a stable
          component rather than one created here; `createElement` says so
          without a local capitalised binding. */}
      {createElement(getIcon(name), {
        size: glyphs[size],
        color: glyphColor,
        weight: "regular",
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center" },
});
