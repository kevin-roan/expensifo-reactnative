import { View } from "react-native";
import { ArrowDown, ArrowUp } from "phosphor-react-native";

import { useTheme, useThemedStyles } from "@/theme";
import type { TypographyVariant } from "@/theme/typography";
import { AppText } from "./AppText";
import { createStyles } from "./AmountText.styles";

type AmountTextProps = {
  /** Pre-formatted string from the placeholder layer, e.g. "$1,240.00". */
  value: string;
  direction?: "income" | "expense" | "neutral";
  variant?: TypographyVariant;
  /**
   * The sign is carried by a glyph, not by colour: a monochrome skin has no
   * hue to spend on it, and a colour skin must still read for anyone who
   * cannot tell its green from its red.
   */
  showArrow?: boolean;
  tint?: string;
};

export function AmountText({
  value,
  direction = "neutral",
  variant = "amount",
  showArrow = false,
  tint,
}: AmountTextProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const color =
    tint ??
    (direction === "income"
      ? theme.colors.positive
      : direction === "expense"
        ? theme.colors.negative
        : theme.colors.text);

  const Arrow = direction === "income" ? ArrowUp : ArrowDown;

  // The glyph scales off the type scale instead of being pinned to one size, so
  // the arrow beside a hero amount is not the same 14pt mark as the one beside
  // a list row.
  const face = theme.typography[variant];
  const fontSize = face.fontSize ?? theme.typography.amount.fontSize ?? 0;
  const glyph =
    fontSize >= (theme.typography.display.fontSize ?? 0)
      ? theme.iconSize.xl
      : fontSize >= (theme.typography.h2.fontSize ?? 0)
        ? theme.iconSize.md
        : theme.iconSize.xs;

  // The arrow sits in a slot exactly one line box tall and one glyph wide.
  // Centring in that box puts it on the figure's baseline with no magic offset,
  // and the slot keeps its width when the direction is neutral — so stacked
  // amounts start at the same x and, with tabular mono digits, agree on the
  // decimal point.
  const slot = { width: glyph, height: face.lineHeight ?? glyph };

  return (
    <View style={styles.row}>
      {showArrow ? (
        <View style={[styles.slot, slot]}>
          {direction === "neutral" ? null : (
            <Arrow size={glyph} color={color} weight="bold" />
          )}
        </View>
      ) : null}
      <AppText variant={variant} tint={color} style={styles.figure}>
        {value}
      </AppText>
    </View>
  );
}
