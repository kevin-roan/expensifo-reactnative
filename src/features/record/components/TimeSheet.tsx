import { useState } from "react";
import { ScrollView, View } from "react-native";

import { AppText, BottomSheet, Button, Chip } from "@/components/ui";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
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
        <AppText variant="amount" align="center">
          {`${pad(hour)}:${pad(minute)}`}
        </AppText>

        <AppText variant="caption" color="textTertiary">
          {editorCopy.timeLabel}
        </AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chips}>
            {HOURS.map((candidate) => (
              <Chip
                key={candidate}
                size="sm"
                label={pad(candidate)}
                selected={candidate === hour}
                onPress={() => setHour(candidate)}
              />
            ))}
          </View>
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chips}>
            {MINUTES.map((candidate) => (
              <Chip
                key={candidate}
                size="sm"
                label={pad(candidate)}
                selected={candidate === minute}
                onPress={() => setMinute(candidate)}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    </BottomSheet>
  );
}
