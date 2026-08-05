import { View } from "react-native";

import { AppText, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";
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
 * "1 $ (USD) = [ 0.92 ] € (EUR)" — the rate saves on every keystroke, so the
 * row carries no save button of its own.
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
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <View style={styles.inputRow}>
        <AppText variant="body" style={styles.leading} numberOfLines={1}>
          {`1 ${symbol} (${code}) =`}
        </AppText>
        <TextField
          containerStyle={styles.field}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder="0"
        />
        <AppText variant="body" color="textSecondary" numberOfLines={1}>
          {`${mainSymbol} (${mainCode})`}
        </AppText>
      </View>
      {usedByLabel ? (
        <AppText variant="caption" color="textTertiary" numberOfLines={2}>
          {usedByLabel}
        </AppText>
      ) : null}
    </View>
  );
}
