import { View } from "react-native";

import { AppText } from "@/components/ui";
import {
  CurrencyPickerList,
  type PickerCurrency,
} from "@/features/currencies/components/CurrencyPickerList";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./CurrencyStep.styles";

type CurrencyStepProps = {
  items: readonly PickerCurrency[];
  query: string;
  onQueryChange: (next: string) => void;
  selectedCode: string;
  onSelect: (code: string) => void;
};

/**
 * The main currency, over the real catalogue and the same searchable list the
 * settings picker uses. It opens on the device locale's currency, so the step
 * is a confirmation as often as it is a choice.
 */
export function CurrencyStep({
  items,
  query,
  onQueryChange,
  selectedCode,
  onSelect,
}: CurrencyStepProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.body}>
      <View style={styles.intro}>
        <AppText variant="h2">Your main currency</AppText>
        <AppText variant="body" color="textSecondary">
          Every wallet and conversion rate is measured against it. Settings can
          change it later.
        </AppText>
      </View>

      <CurrencyPickerList
        items={items}
        query={query}
        onQueryChange={onQueryChange}
        selectedCode={selectedCode}
        onSelect={onSelect}
      />
    </View>
  );
}
