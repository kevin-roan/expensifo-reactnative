import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./CurrencySymbolTile.styles";

type CurrencySymbolTileProps = {
  symbol: string;
  size?: "sm" | "md" | "lg";
  variant?: "surface" | "outline" | "inverse";
};

/** Square tile that renders a currency glyph where an IconTile would sit. */
export function CurrencySymbolTile({
  symbol,
  size = "md",
  variant = "surface",
}: CurrencySymbolTileProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const textVariant = size === "lg" ? "h2" : size === "md" ? "title" : "label";
  const tint = variant === "inverse" ? theme.colors.inverseText : theme.colors.text;

  return (
    <View style={[styles.tile, styles[size], styles[variant]]}>
      <AppText
        variant={textVariant}
        tint={tint}
        style={styles.glyph}
        numberOfLines={1}
        // "CHF" is three times the width of "$": shrink the glyph to fit rather
        // than let it stretch the tile or truncate.
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {symbol}
      </AppText>
    </View>
  );
}
