import { Pressable, View } from "react-native";
import { CalendarBlank, Clock } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./RecordFields.styles";

type DateTimeRowProps = {
  dateLabel: string;
  timeLabel: string;
  hasTime: boolean;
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
  onPressDate,
  onPressTime,
  onClearTime,
}: DateTimeRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <View style={styles.leading}>
        <CalendarBlank size={theme.iconSize.md} color={theme.colors.icon} />
      </View>
      <Pressable
        onPress={onPressDate}
        style={({ pressed }) => [styles.half, pressed && styles.pressed]}
      >
        <AppText variant="caption" color="textTertiary">
          {editorCopy.dateLabel}
        </AppText>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {dateLabel}
        </AppText>
      </Pressable>
      <View style={styles.separator}>
        <Clock size={theme.iconSize.sm} color={theme.colors.iconMuted} />
      </View>
      <Pressable
        onPress={onPressTime}
        onLongPress={hasTime ? onClearTime : undefined}
        style={({ pressed }) => [styles.half, pressed && styles.pressed]}
      >
        <AppText variant="caption" color="textTertiary">
          {editorCopy.timeLabel}
        </AppText>
        <AppText
          variant="bodyMedium"
          color={hasTime ? "text" : "textTertiary"}
          numberOfLines={1}
        >
          {timeLabel}
        </AppText>
      </Pressable>
    </View>
  );
}
