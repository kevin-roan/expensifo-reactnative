import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, BottomSheet, Divider, ListRow } from "@/components/ui";
import { currencies } from "@/placeholders";
import { editProfileCopy } from "@/placeholders/profiles";
import { useTheme } from "@/theme";

type CurrencySheetProps = {
  visible: boolean;
  selectedCode: string;
  onClose: () => void;
};

/** Static list of currencies — display only, no rates are applied. */
export function CurrencySheet({ visible, selectedCode, onClose }: CurrencySheetProps) {
  const theme = useTheme();

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editProfileCopy.currencySheetTitle}
    >
      <View>
        {currencies.slice(0, 6).map((currency, index) => (
          <View key={currency.code}>
            {index > 0 ? <Divider /> : null}
            <ListRow
              title={`${currency.code} · ${currency.symbol}`}
              subtitle={currency.name}
              onPress={onClose}
              right={
                currency.code === selectedCode ? (
                  <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                ) : (
                  <AppText variant="caption" color="textTertiary">
                    {currency.symbol}
                  </AppText>
                )
              }
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
