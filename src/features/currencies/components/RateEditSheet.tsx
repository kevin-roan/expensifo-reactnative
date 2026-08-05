import { View } from "react-native";

import { AppText, BottomSheet, Button, TextField } from "@/components/ui";
import type { Currency } from "@/models";
import { conversionRatesCopy } from "@/placeholders/currencies";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./RateEditSheet.styles";

type RateEditSheetProps = {
  visible: boolean;
  currency: Currency | null;
  value: string;
  onClose: () => void;
};

/** Bottom sheet holding a single rate field plus save / cancel. */
export function RateEditSheet({
  visible,
  currency,
  value,
  onClose,
}: RateEditSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={conversionRatesCopy.editSheetTitle}
      footer={
        <View style={styles.footer}>
          <Button
            label={conversionRatesCopy.cancelLabel}
            variant="secondary"
            onPress={onClose}
            style={styles.action}
          />
          <Button
            label={conversionRatesCopy.saveLabel}
            variant="primary"
            onPress={onClose}
            style={styles.action}
          />
        </View>
      }
    >
      <View style={styles.content}>
        <AppText variant="body" color="textSecondary">
          {currency ? `${currency.code} — ${currency.name}` : conversionRatesCopy.sourceLabel}
        </AppText>
        <TextField
          label={conversionRatesCopy.editFieldLabel}
          helperText={conversionRatesCopy.editHelper}
          value={value}
                    keyboardType="decimal-pad"
          placeholder="1.00"
        />
      </View>
    </BottomSheet>
  );
}
