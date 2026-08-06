import { Pressable, View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, Badge } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { createStyles } from "./CurrencyRow.styles";

type CurrencyRowProps = {
  code: string;
  /** Name, plus whatever note the list wants under the code. */
  detail: string;
  symbol: string;
  /** Pre-formatted rate, right-aligned into the tabular mono column. */
  rateLabel?: string;
  /**
   * Undefined in a list that cannot be selected. Passing a boolean reserves the
   * check slot on every row, so ticking one never shifts the row's content.
   */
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
  rateLabel,
  selected,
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
      {rateLabel ? (
        <AppText
          variant="amountSmall"
          color="textSecondary"
          align="right"
          style={styles.rate}
          numberOfLines={1}
        >
          {rateLabel}
        </AppText>
      ) : null}
      {selected === undefined ? null : (
        <View style={styles.check}>
          {selected ? (
            <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
          ) : null}
        </View>
      )}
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
