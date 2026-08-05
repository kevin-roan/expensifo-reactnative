import { ScrollView } from "react-native";

import { Chip } from "@/components/ui";
import type { PeriodOption } from "@/models";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./DatePickerStrip.styles";

type DatePickerStripProps = {
  options: PeriodOption[];
  selectedKey: string;
};

/** Horizontal month strip shown above the summary card. */
export function DatePickerStrip({ options, selectedKey }: DatePickerStripProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {options.map((option) => (
        <Chip
          key={option.key}
          label={option.label}
          size="sm"
          selected={option.key === selectedKey}
        />
      ))}
    </ScrollView>
  );
}
