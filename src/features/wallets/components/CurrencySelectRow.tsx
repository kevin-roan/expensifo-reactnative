import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { CurrencyOption } from "../types";
import { createStyles } from "./CurrencySelectRow.styles";

type CurrencySelectRowProps = {
  currency: CurrencyOption;
  selected: boolean;
  onPress: () => void;
};

/** Currency row: symbol tile, ISO code as title, name as caption. */
export function CurrencySelectRow({
  currency,
  selected,
  onPress,
}: CurrencySelectRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ListRow
      title={currency.code}
      subtitle={currency.name}
      left={
        <View style={styles.symbolTile}>
          <AppText variant="labelStrong">{currency.symbol}</AppText>
        </View>
      }
      right={
        selected ? (
          <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        ) : undefined
      }
      onPress={onPress}
    />
  );
}
