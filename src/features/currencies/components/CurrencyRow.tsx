import { Pressable, View } from "react-native";
import { Check, DotsThreeVertical } from "phosphor-react-native";

import { AppText, IconButton } from "@/components/ui";
import type { Currency } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { createStyles } from "./CurrencyRow.styles";

type CurrencyRowProps = {
  currency: Currency;
  /** Draws the check glyph. */
  selected?: boolean;
  /** Inverts the whole row — used by the single-select main currency list. */
  inverted?: boolean;
  /** Adds the overflow IconButton on the trailing edge. */
  showMenu?: boolean;
  onPress?: () => void;
  onOpenMenu?: () => void;
};

/** Symbol tile · code · name, with a selection or overflow affordance. */
export function CurrencyRow({
  currency,
  selected = false,
  inverted = false,
  showMenu = false,
  onPress,
  onOpenMenu,
}: CurrencyRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);



  const titleTint = inverted ? theme.colors.inverseText : theme.colors.text;
  const captionTint = inverted ? theme.colors.inverseText : theme.colors.textSecondary;
  const glyphTint = inverted ? theme.colors.inverseText : theme.colors.icon;

  const content = (
    <>
      <CurrencySymbolTile
        symbol={currency.symbol}
        size="sm"
        variant={inverted ? "outline" : "surface"}
      />
      <View style={styles.body}>
        <AppText variant="bodyStrong" tint={titleTint} numberOfLines={1}>
          {currency.code}
        </AppText>
        <AppText variant="caption" tint={captionTint} numberOfLines={1}>
          {currency.name}
        </AppText>
      </View>
      {showMenu ? (
        <IconButton variant="plain" size="sm" onPress={onOpenMenu}>
          <DotsThreeVertical
            size={theme.iconSize.md}
            color={theme.colors.iconMuted}
            weight="bold"
          />
        </IconButton>
      ) : null}
      {selected ? (
        <Check size={theme.iconSize.md} color={glyphTint} weight="bold" />
      ) : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.row, inverted && styles.inverted]}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        inverted && styles.inverted,
        pressed && styles.pressed,
      ]}
    >
      {content}
    </Pressable>
  );
}
