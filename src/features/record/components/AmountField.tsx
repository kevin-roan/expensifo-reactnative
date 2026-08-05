import { View } from "react-native";

import { AppText, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import type { AmountInput } from "../hooks/useAmountInput";
import { createStyles } from "./AmountDisplay.styles";

type AmountFieldProps = {
  amount: AmountInput;
  sign: "-" | "+";
  currencySymbol: string;
  caption: string;
  /** 0 = phone keypad (carries the math symbols), 1 = plain number pad. */
  keyboard: 0 | 1;
};

/**
 * The system-keyboard alternative to the in-app keypad. It runs the SAME
 * formatter pipeline, so an expression typed here still solves itself after
 * two seconds of stillness.
 */
export function AmountField({
  amount,
  sign,
  currencySymbol,
  caption,
  keyboard,
}: AmountFieldProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.fieldContainer}>
      <TextField
        label={editorCopy.amountLabel}
        placeholder={editorCopy.amountPlaceholder}
        value={amount.text}
        onChangeText={amount.setText}
        onBlur={amount.submit}
        keyboardType={keyboard === 0 ? "phone-pad" : "numeric"}
        left={
          <View style={styles.signBox}>
            <AppText variant="labelStrong">{sign}</AppText>
          </View>
        }
        right={
          currencySymbol ? (
            <AppText variant="label" color="textSecondary">
              {currencySymbol}
            </AppText>
          ) : undefined
        }
        helperText={caption}
      />
    </View>
  );
}
