import { View } from "react-native";

import { useThemedStyles } from "@/theme";
import { createStyles } from "./ColorSwatch.styles";

type ColorSwatchProps = {
  /** A resolved token — the theme picks it, never the screen. */
  color: string;
  size?: "sm" | "md";
};

/**
 * The dot that previews a colour: a filled circle inside a hairline ring, so a
 * swatch the same tone as the surface behind it is still a swatch. Used by the
 * theme picker in both places it appears — the settings row and the sheet.
 */
export function ColorSwatch({ color, size = "md" }: ColorSwatchProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.ring, styles[size]]}>
      <View style={[styles.fill, { backgroundColor: color }]} />
    </View>
  );
}
