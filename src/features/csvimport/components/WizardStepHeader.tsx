import type { ReactNode } from "react";
import { View } from "react-native";

import { ScreenHeader } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { StepIndicator } from "./StepIndicator";
import { createStyles } from "./WizardStepHeader.styles";

type WizardStepHeaderProps = {
  title: string;
  /** 1-based index of the active wizard step. */
  step: number;
  /** Omitted while an import is running, so the step cannot be left. */
  onBack?: () => void;
  right?: ReactNode;
};

/**
 * The title-and-progress block every wizard step opens with. It exists so the
 * four steps share one header treatment — nothing may shift as they advance.
 */
export function WizardStepHeader({ title, step, onBack, right }: WizardStepHeaderProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.header}>
      <ScreenHeader title={title} onBack={onBack} right={right} />
      <StepIndicator step={step} />
    </View>
  );
}
