import { useState } from "react";
import { Pressable, View } from "react-native";
import { CaretLeft, CaretRight } from "phosphor-react-native";

import { AppText, BottomSheet, IconButton } from "@/components/ui";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import {
  addMonths,
  formatDate,
  formatMonthYear,
  isSameDay,
  resolveFirstDayOfWeek,
} from "@/lib/format";
import { useFormatSettings } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { monthWeeks, weekdayInitials } from "./calendar";
import { createStyles } from "./DateSheet.styles";

type DateSheetProps = {
  visible: boolean;
  title: string;
  /** The day currently held, or null when nothing is set yet. */
  value: Date | null;
  onSelect: (day: Date) => void;
  onClose: () => void;
};

/** A month calendar. The picked day is returned as a bare local date. */
export function DateSheet({ visible, title, value, onSelect, onClose }: DateSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const settings = useFormatSettings();
  const [month, setMonth] = useState(() => value ?? new Date());

  // Re-open on the month the value lives in, not wherever it was left.
  useSeedOnOpen(visible, () => setMonth(value ?? new Date()));

  const firstDayOfWeek = resolveFirstDayOfWeek(settings.firstDayOfWeek, settings.locale);
  const weeks = monthWeeks(month, firstDayOfWeek);
  const today = new Date();

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View style={styles.calendar}>
        <View style={styles.header}>
          <IconButton
            variant="surface"
            size="sm"
            accessibilityLabel={editorCopy.previousMonth}
            onPress={() => setMonth(addMonths(month, -1))}
          >
            <CaretLeft size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
          </IconButton>
          <AppText variant="bodyStrong">{formatMonthYear(month, settings)}</AppText>
          <IconButton
            variant="surface"
            size="sm"
            accessibilityLabel={editorCopy.nextMonth}
            onPress={() => setMonth(addMonths(month, 1))}
          >
            <CaretRight size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
          </IconButton>
        </View>

        <View style={styles.week}>
          {weekdayInitials(firstDayOfWeek, settings.locale).map((initial, index) => (
            <View key={`${initial}-${index}`} style={styles.cell}>
              <AppText variant="caption" color="textTertiary">
                {initial}
              </AppText>
            </View>
          ))}
        </View>

        {weeks.map((week, weekIndex) => (
          <View key={`week-${weekIndex}`} style={styles.week}>
            {week.map((day, index) => {
              if (day === null) return <View key={`blank-${index}`} style={styles.cell} />;
              const selected = value !== null && isSameDay(day, value);
              const isToday = isSameDay(day, today);
              return (
                <Pressable
                  key={day.toISOString()}
                  onPress={() => onSelect(day)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={formatDate(day, settings)}
                  style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
                >
                  <View
                    style={[
                      styles.dayShape,
                      selected && styles.daySelected,
                      !selected && isToday && styles.dayToday,
                    ]}
                  >
                    <AppText variant="label" color={selected ? "inverseText" : "text"}>
                      {String(day.getDate())}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
