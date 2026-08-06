import { View } from "react-native";

import { AppText, ListRow, TextField } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { DecimalDigitsField } from "./DecimalDigitsField";
import { createStyles } from "./RateForm.styles";

type RateFormProps = {
  code: string;
  name: string;
  symbol: string;
  mainCode: string | null;
  mainSymbol: string;
  rateText: string;
  onChangeRate: (next: string) => void;
  error: string | null;
  decimalDigits: number | null;
  onChangeDigits: (next: number | null) => void;
  globalDigits: number;
  /** Omitted while editing an existing currency, whose code is fixed. */
  onChangeCurrency?: () => void;
};

/** Step two of adding a currency: what one unit of it is worth in the main one. */
export function RateForm({
  code,
  name,
  symbol,
  mainCode,
  mainSymbol,
  rateText,
  onChangeRate,
  error,
  decimalDigits,
  onChangeDigits,
  globalDigits,
  onChangeCurrency,
}: RateFormProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <ListRow
        title={code}
        subtitle={name}
        left={<CurrencySymbolTile symbol={symbol} size="sm" />}
        variant="card"
        showChevron={onChangeCurrency !== undefined}
        onPress={onChangeCurrency}
      />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText variant="overline" color="textTertiary">
            Conversion rate
          </AppText>
          <AppText variant="body" color="textSecondary">
            {`1 ${code} = ? ${mainSymbol}${mainCode ? ` (${mainCode})` : ""}`}
          </AppText>
        </View>
        <TextField
          label={`1 ${code} =`}
          value={rateText}
          onChangeText={onChangeRate}
          style={[theme.typography.amount, styles.rateInput]}
          keyboardType="decimal-pad"
          placeholder="0"
          helperText={error ?? undefined}
          right={
            <AppText variant="label" color="textSecondary">
              {mainSymbol}
            </AppText>
          }
        />
      </View>

      <DecimalDigitsField
        value={decimalDigits}
        globalDigits={globalDigits}
        onChange={onChangeDigits}
      />
    </View>
  );
}
