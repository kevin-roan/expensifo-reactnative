import { View } from "react-native";

import { BottomSheet, Chip } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./YearPickerSheet.styles";

type YearPickerSheetProps = {
  title: string;
  years: string[];
  selectedYear: string;
  visible: boolean;
  onClose: () => void;
};

/** Year chips in a bottom sheet. */
export function YearPickerSheet({
  title,
  years,
  selectedYear,
  visible,
  onClose,
}: YearPickerSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View style={styles.grid}>
        {years.map((year) => (
          <Chip key={year} label={year} selected={year === selectedYear} onPress={onClose} />
        ))}
      </View>
    </BottomSheet>
  );
}
