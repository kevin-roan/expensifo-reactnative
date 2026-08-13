import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Divider, ListRow } from "@/components/ui";
import type { RecurrentPeriod } from "@/db/enums";
import { periodLabel } from "@/lib/recurrence";
import { useTheme } from "@/theme";

import { editorCopy } from "../copy";

type RecurrenceSheetProps = {
  visible: boolean;
  selected: RecurrentPeriod | null;
  /** "Custom" defers to the interval dialog instead of committing here. */
  onSelect: (period: RecurrentPeriod) => void;
  onClose: () => void;
};

/** The reference's dropdown order, shortest interval first, Custom last. */
const PERIODS: readonly RecurrentPeriod[] = [
  "everyDay",
  "everyWeek",
  "everyTwoWeeks",
  "everyFourWeeks",
  "everyMonth",
  "everyThreeMonths",
  "everyFourMonths",
  "everyYear",
  "custom",
];

/** The repeat-period chooser, ending in the custom-interval escape hatch. */
export function RecurrenceSheet({
  visible,
  selected,
  onSelect,
  onClose,
}: RecurrenceSheetProps) {
  const theme = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title={editorCopy.periodSheetTitle}>
      <View>
        {PERIODS.map((period, index) => (
          <View key={period}>
            {index > 0 ? <Divider /> : null}
            <ListRow
              title={period === "custom" ? editorCopy.customPeriod : periodLabel(period)}
              onPress={() => onSelect(period)}
              right={
                period === selected ? (
                  <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                ) : undefined
              }
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
