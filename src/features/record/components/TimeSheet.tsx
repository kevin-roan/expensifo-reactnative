import { useState } from "react";
import { View } from "react-native";

import { AppText, BottomSheet, Button } from "@/components/ui";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { WheelPicker } from "./WheelPicker";
import { createStyles } from "./TimeSheet.styles";

type TimeSheetProps = {
  visible: boolean;
  /** The time currently held; midnight when the record has no time of day. */
  value: Date;
  onSelect: (hour: number, minute: number) => void;
  onClose: () => void;
};

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
/**
 * Every minute, not a five-minute grid: the platform picker the reference uses
 * has full resolution, and a coarse list would silently round a record already
 * stored at 07:13.
 */
const MINUTES = Array.from({ length: 60 }, (_, minute) => minute);
const pad = (value: number): string => String(value).padStart(2, "0");

/** Hour and minute, chosen separately then confirmed. */
export function TimeSheet({ visible, value, onSelect, onClose }: TimeSheetProps) {
  const styles = useThemedStyles(createStyles);
  const [hour, setHour] = useState(value.getHours());
  const [minute, setMinute] = useState(value.getMinutes());

  // Re-opening starts again from the time the record actually holds.
  useSeedOnOpen(visible, () => {
    setHour(value.getHours());
    setMinute(value.getMinutes());
  });

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editorCopy.timeSheetTitle}
      // The two wheels are scrollers of a fixed height; the sheet must not put
      // a third scroll view around them.
      scrollable={false}
      footer={
        <Button
          label={editorCopy.done}
          fullWidth
          size="lg"
          onPress={() => onSelect(hour, minute)}
        />
      }
    >
      <View style={styles.container}>
        {/* The chosen time, at hero-symbol scale: it is what the sheet is about. */}
        <AppText variant="amountHeroSymbol" align="center">
          {`${pad(hour)}:${pad(minute)}`}
        </AppText>

        {/* Both wheels are labelled. One naked column of numbers beside another
            is unreadable — nothing on screen says which is the minute. */}
        <View style={styles.wheels}>
          <WheelPicker
            label={editorCopy.hourLabel}
            values={HOURS}
            format={pad}
            value={hour}
            onChange={setHour}
          />
          <WheelPicker
            label={editorCopy.minuteLabel}
            values={MINUTES}
            format={pad}
            value={minute}
            onChange={setMinute}
          />
        </View>
      </View>
    </BottomSheet>
  );
}
