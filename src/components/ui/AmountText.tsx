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
  /** Monochrome cannot signal sign — an arrow glyph does. */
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

  return (
    <View style={styles.row}>
      {showArrow && direction !== "neutral" ? (
        <Arrow size={theme.iconSize.xs} color={color} weight="bold" />
      ) : null}
      <AppText variant={variant} tint={color}>
        {value}
      </AppText>
    </View>
  );
}
