import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./StepIndicator.styles";

/** The four steps, in the order the wizard walks them. */
export const CSV_STEP_LABELS = ["Source", "Preview", "Mapping", "Summary"] as const;

type StepIndicatorProps = {
  /** 1-based index of the active wizard step. */
  step: number;
};

/**
 * Four segments: the steps already walked carry the accent's wash, the active
 * one is filled with the accent itself, and the rest are empty track — so the
 * bar states how far in you are, not merely where you are.
 */
export function StepIndicator({ step }: StepIndicatorProps) {
  const styles = useThemedStyles(createStyles);
  const total = CSV_STEP_LABELS.length;
  const label = CSV_STEP_LABELS[step - 1] ?? "";

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        {CSV_STEP_LABELS.map((stepLabel, index) => (
          <View
            key={stepLabel}
            style={[
              styles.segment,
              index < step - 1 && styles.segmentDone,
              index === step - 1 && styles.segmentActive,
            ]}
          />
        ))}
      </View>
      <AppText variant="overline" color="textTertiary">
        {`Step ${step} of ${total} · ${label}`}
      </AppText>
    </View>
  );
}
