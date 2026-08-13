import { View } from "react-native";
import { X } from "phosphor-react-native";

import { Divider, FieldRow, FieldValue, IconButton } from "@/components/ui";
import { useTheme } from "@/theme";

import { editorCopy } from "../copy";

type RecurrenceRowsProps = {
  periodLabel: string;
  endDateLabel: string;
  hasPeriod: boolean;
  hasEndDate: boolean;
  /** A record that already exists cannot become — or stop being — recurring. */
  editable: boolean;
  /**
   * The reference hides the end-date row on a pattern-generated record that
   * has no end date, instead of printing "Not set".
   */
  showEndDate?: boolean;
  onPressPeriod: () => void;
  onClearPeriod: () => void;
  onPressEndDate: () => void;
  onClearEndDate: () => void;
};

/** The repeat period and, once one is set, the optional end date. */
export function RecurrenceRows({
  periodLabel,
  endDateLabel,
  hasPeriod,
  hasEndDate,
  editable,
  showEndDate = true,
  onPressPeriod,
  onClearPeriod,
  onPressEndDate,
  onClearEndDate,
}: RecurrenceRowsProps) {
  const theme = useTheme();

  const clearButton = (onPress: () => void) => (
    <IconButton variant="plain" size="sm" onPress={onPress}>
      <X size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
    </IconButton>
  );

  return (
    <View>
      <FieldRow
        icon="recurring"
        right={hasPeriod && editable ? clearButton(onClearPeriod) : undefined}
      >
        <FieldValue
          label={editorCopy.repeatLabel}
          value={periodLabel}
          empty={!hasPeriod}
          onPress={editable ? onPressPeriod : undefined}
        />
      </FieldRow>

      {hasPeriod && showEndDate ? (
        <>
          <Divider inset />
          <FieldRow
            icon="calendarEnd"
            right={hasEndDate && editable ? clearButton(onClearEndDate) : undefined}
          >
            <FieldValue
              label={editorCopy.endDateLabel}
              value={endDateLabel}
              empty={!hasEndDate}
              onPress={editable ? onPressEndDate : undefined}
            />
          </FieldRow>
        </>
      ) : null}
    </View>
  );
}
