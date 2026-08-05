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

/** The monochrome equivalent of the coloured category bubbles in the refs. */
export function IconTile({
  name,
  size = "md",
  variant = "surface",
  shape = "squircle",
  style,
}: IconTileProps) {
  const theme = useTheme();
  const Icon = getIcon(name);

  const dimensions = { sm: 36, md: 44, lg: 56 } as const;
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
        },
        surfaces[variant],
        style,
      ]}
    >
      <Icon size={glyphs[size]} color={glyphColor} weight="regular" />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center" },
});
