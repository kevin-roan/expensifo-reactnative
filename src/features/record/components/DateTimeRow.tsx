import { Clock } from "phosphor-react-native";

import { FieldRow, FieldSeparator, FieldValue } from "@/components/ui";
import { useTheme } from "@/theme";

import { editorCopy } from "../copy";

type DateTimeRowProps = {
  dateLabel: string;
  timeLabel: string;
  hasTime: boolean;
  /** False in the read-only view: both pickers become inert. */
  editable?: boolean;
  onPressDate: () => void;
  onPressTime: () => void;
  /** Long-pressing the time drops it, exactly as the reference does. */
  onClearTime: () => void;
};

/** Date and time are separate pickers, sharing one row. */
export function DateTimeRow({
  dateLabel,
  timeLabel,
  hasTime,
  editable = true,
  onPressDate,
  onPressTime,
  onClearTime,
}: DateTimeRowProps) {
  const theme = useTheme();

  return (
    <FieldRow icon="calendar">
      <FieldValue
        label={editorCopy.dateLabel}
        value={dateLabel}
        onPress={editable ? onPressDate : undefined}
      />
      <FieldSeparator>
        <Clock size={theme.iconSize.sm} color={theme.colors.iconMuted} />
      </FieldSeparator>
      <FieldValue
        label={editorCopy.timeLabel}
        value={timeLabel}
        empty={!hasTime}
        onPress={editable ? onPressTime : undefined}
        onLongPress={editable && hasTime ? onClearTime : undefined}
      />
    </FieldRow>
  );
}
