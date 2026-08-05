import { View } from "react-native";

import { AmountText, AppText, BottomSheet, Divider, ListRow } from "@/components/ui";
import { currencyBreakdown, totalBalanceLabel } from "@/placeholders";
import { walletsScreenCopy } from "@/placeholders/walletsExtra";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./CurrencyBreakdownSheet.styles";

type CurrencyBreakdownSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/** Total balance split per currency. */
export function CurrencyBreakdownSheet({
  visible,
  onClose,
}: CurrencyBreakdownSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={walletsScreenCopy.breakdownTitle}
    >
      <View style={styles.list}>
        {currencyBreakdown.map((entry) => (
          <ListRow
            key={entry.id}
            title={entry.label}
            right={<AmountText value={entry.valueLabel} variant="amount" />}
          />
        ))}
        <Divider spacingKey="sm" />
        <View style={styles.totalRow}>
          <AppText variant="labelStrong">{walletsScreenCopy.totalBalanceCaption}</AppText>
          <AmountText value={totalBalanceLabel} variant="amount" />
        </View>
        <AppText variant="caption" color="textTertiary">
          {walletsScreenCopy.breakdownFootnote}
        </AppText>
      </View>
    </BottomSheet>
  );
}
