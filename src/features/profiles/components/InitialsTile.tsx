import { View, type ViewStyle } from "react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./InitialsTile.styles";

type InitialsTileProps = {
  initials: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "surface" | "inverse" | "outline";
  style?: ViewStyle;
};

/** Circular monogram tile — the profile stand-in for an avatar image. */
export function InitialsTile({
  initials,
  size = "md",
  variant = "surface",
  style,
}: InitialsTileProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  // The tile edges are the shared square-tile tokens, so a monogram measures
  // exactly what an icon tile of the same size does.
  const dimensions = theme.layout.tile;
  const variants = { sm: "label", md: "title", lg: "h2", xl: "h1" } as const;

  return (
    <View
      style={[
        styles.tile,
        { width: dimensions[size], height: dimensions[size] },
        styles[variant],
        style,
      ]}
    >
      <AppText
        variant={variants[size]}
        tint={variant === "inverse" ? theme.colors.inverseText : theme.colors.text}
      >
        {initials}
      </AppText>
    </View>
  );
}
