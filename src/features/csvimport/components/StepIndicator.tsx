import { View } from "react-native";

import { AppText } from "@/components/ui";
import { csvStepCopy, csvStepLabels } from "@/placeholders/csv";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./StepIndicator.styles";

type StepIndicatorProps = {
  /** 1-based index of the active wizard step. */
  step: number;
};

/** Four monochrome segments; the active one is filled. */
export function StepIndicator({ step }: StepIndicatorProps) {
  const styles = useThemedStyles(createStyles);
  const total = csvStepLabels.length;
  const label = csvStepLabels[step - 1] ?? "";
  const caption = `${csvStepCopy.prefix} ${step} ${csvStepCopy.joiner} ${total}${csvStepCopy.separator}${label}`;

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        {csvStepLabels.map((stepLabel, index) => (
          <View
            key={stepLabel}
            style={[styles.segment, index === step - 1 && styles.segmentActive]}
          />
        ))}
      </View>
      <AppText variant="overline" color="textTertiary">
        {caption}
      </AppText>
    </View>
  );
}
