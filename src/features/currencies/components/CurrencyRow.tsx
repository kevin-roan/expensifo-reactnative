import { Pressable, View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, Badge } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { createStyles } from "./CurrencyRow.styles";

type CurrencyRowProps = {
  code: string;
  /** Name, plus whatever rate detail the list wants under the code. */
  detail: string;
  symbol: string;
  /** Draws the check glyph on the trailing edge. */
  selected?: boolean;
  badgeLabel?: string;
  onPress?: () => void;
  onLongPress?: () => void;
};

/** Symbol tile · code · name — the row every currency list is built from. */
export function CurrencyRow({
  code,
  detail,
  symbol,
  selected = false,
  badgeLabel,
  onPress,
  onLongPress,
}: CurrencyRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const content = (
    <>
      <CurrencySymbolTile symbol={symbol} size="sm" />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {code}
          </AppText>
          {badgeLabel ? <Badge label={badgeLabel} variant="solid" /> : null}
        </View>
        <AppText variant="caption" color="textSecondary" numberOfLines={2}>
          {detail}
        </AppText>
      </View>
      {selected ? (
        <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      ) : null}
    </>
  );

  if (!onPress && !onLongPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}
