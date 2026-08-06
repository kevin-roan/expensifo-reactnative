import { View } from "react-native";

import { useThemedStyles } from "@/theme";

import { createStyles } from "./StepIndicator.styles";

type StepIndicatorProps = {
  total: number;
  /** Zero-based index of the step being shown. */
  current: number;
};

/**
 * Four bars: the one in hand runs long and solid, the ones behind it stay
 * short and mid-tone, the ones ahead sit on the sunken track. No package, no
 * animation — the position is legible at a glance and never moves the header.
 */
export function StepIndicator({ total, current }: StepIndicatorProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row} accessibilityRole="progressbar">
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.bar,
            index === current && styles.active,
            index < current && styles.done,
          ]}
        />
      ))}
    </View>
  );
}
