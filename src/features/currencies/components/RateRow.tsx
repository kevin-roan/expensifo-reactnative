import { View } from "react-native";

import { AppText, TextField } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { createStyles } from "./RateRow.styles";

type RateRowProps = {
  /** The currency being priced. */
  code: string;
  symbol: string;
  /** Main currency the rate is expressed in. */
  mainCode: string;
  mainSymbol: string;
  value: string;
  onChangeText: (next: string) => void;
  /** "Used by: Cash, Travel" — empty when no wallet names resolve. */
  usedByLabel?: string;
};

/**
 * "[$] USD  [ 0.92 ] € (EUR)" — the symbol tile is the same fixed column as the
 * currency lists, and the field's digits are tabular and right-aligned so every
 * rate on the page shares one decimal column. The rate saves on every
 * keystroke, so the row carries no save button of its own.
 */
export function RateRow({
  code,
  symbol,
  mainCode,
  mainSymbol,
  value,
  onChangeText,
  usedByLabel,
}: RateRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <View style={styles.inputRow}>
        <CurrencySymbolTile symbol={symbol} size="sm" />
        <AppText variant="bodyStrong" style={styles.leading} numberOfLines={1}>
          {code}
        </AppText>
        <TextField
          containerStyle={styles.field}
          style={[theme.typography.amount, styles.input]}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder="0"
        />
        <AppText variant="label" color="textSecondary" numberOfLines={1}>
          {`${mainSymbol} (${mainCode})`}
        </AppText>
      </View>
      {usedByLabel ? (
        <AppText
          variant="caption"
          color="textTertiary"
          style={styles.usedBy}
          numberOfLines={2}
        >
          {usedByLabel}
        </AppText>
      ) : null}
    </View>
  );
}
