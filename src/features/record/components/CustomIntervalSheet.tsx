import { useState } from "react";
import { View } from "react-native";

import { BottomSheet, Button, Chip, TextField } from "@/components/ui";
import { CustomIntervalUnitValue, type CustomIntervalUnit } from "@/db/enums";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./RecordFields.styles";

type CustomIntervalSheetProps = {
  visible: boolean;
  value: number | null;
  unit: CustomIntervalUnit | null;
  /** Only ever called with a valid interval; cancelling changes nothing. */
  onConfirm: (value: number, unit: CustomIntervalUnit) => void;
  onClose: () => void;
};

const UNITS = Object.keys(CustomIntervalUnitValue) as CustomIntervalUnit[];
const UNIT_LABELS: Record<CustomIntervalUnit, string> = {
  day: "Days",
  week: "Weeks",
  month: "Months",
  year: "Years",
};

/** "Every N days / weeks / months / years". */
export function CustomIntervalSheet({
  visible,
  value,
  unit,
  onConfirm,
  onClose,
}: CustomIntervalSheetProps) {
  const styles = useThemedStyles(createStyles);
  const [text, setText] = useState(String(value ?? 1));
  const [selectedUnit, setSelectedUnit] = useState<CustomIntervalUnit>(unit ?? "month");

  // Re-opening starts again from the interval the draft actually holds.
  useSeedOnOpen(visible, () => {
    setText(String(value ?? 1));
    setSelectedUnit(unit ?? "month");
  });

  const parsed = Number.parseInt(text, 10);
  const valid = Number.isFinite(parsed) && parsed > 0;

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editorCopy.customSheetTitle}
      footer={
        <Button
          label={editorCopy.done}
          fullWidth
          size="lg"
          disabled={!valid}
          onPress={() => valid && onConfirm(parsed, selectedUnit)}
        />
      }
    >
      <View style={styles.section}>
        <TextField
          label={editorCopy.customValueLabel}
          value={text}
          onChangeText={setText}
          keyboardType="number-pad"
          helperText={valid ? undefined : editorCopy.customInvalid}
        />
        <View style={styles.chips}>
          {UNITS.map((candidate) => (
            <Chip
              key={candidate}
              label={UNIT_LABELS[candidate]}
              selected={candidate === selectedUnit}
              onPress={() => setSelectedUnit(candidate)}
            />
          ))}
        </View>
      </View>
    </BottomSheet>
  );
}
