import { ScrollView, View } from "react-native";

import { AppText, Chip } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./DecimalDigitsField.styles";

/**
 * Per-currency overrides go up to 8 digits — wider than the global 0–4 setting,
 * so a crypto balance can keep its precision.
 */
const DIGIT_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

type DecimalDigitsFieldProps = {
  /** Null means "use the global preference". */
  value: number | null;
  globalDigits: number;
  onChange: (next: number | null) => void;
};

/** Fraction-digit override for one currency, as a row of chips. */
export function DecimalDigitsField({
  value,
  globalDigits,
  onChange,
}: DecimalDigitsFieldProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <AppText variant="label" color="textSecondary">
        Decimal digits
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chips}
      >
        <Chip
          label={`Global (${globalDigits})`}
          selected={value === null}
          onPress={() => onChange(null)}
        />
        {DIGIT_OPTIONS.map((digits) => (
          <Chip
            key={digits}
            label={String(digits)}
            selected={value === digits}
            onPress={() => onChange(digits)}
          />
        ))}
      </ScrollView>
      <AppText variant="caption" color="textTertiary">
        How many decimals amounts in this currency are shown with.
      </AppText>
    </View>
  );
}
