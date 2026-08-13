import { useState } from "react";
import { Pressable, View } from "react-native";
import { CaretLeft, CaretRight } from "phosphor-react-native";

import { AppText, BottomSheet, Button, IconButton } from "@/components/ui";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import {
  addMonths,
  endOfDay,
  formatDateRange,
  formatMonthYear,
  isSameDay,
  resolveFirstDayOfWeek,
  startOfDay,
  type DateInterval,
} from "@/lib/format";
import { useFormatSettings } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import { isWithinDays, monthGrid, weekdayInitials } from "./calendarGrid";
import { createStyles } from "./DateRangeSheet.styles";

type DateRangeSheetProps = {
  visible: boolean;
  /** The period currently shown, so the sheet opens where the user is. */
  anchor: DateInterval;
  onSelect: (interval: DateInterval) => void;
  onClose: () => void;
};

/** Two taps make a range: the first sets the start, the second the end. */
export function DateRangeSheet({
  visible,
  anchor,
  onSelect,
  onClose,
}: DateRangeSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const settings = useFormatSettings();

  const [month, setMonth] = useState(() => anchor.from);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);

  // Re-open on the period the list is showing, with the range unstarted.
  useSeedOnOpen(visible, () => {
    setMonth(anchor.from);
    setFrom(null);
    setTo(null);
  });

  const pick = (day: Date) => {
    // A second tap before the start restarts the range rather than inverting it.
    if (from === null || to !== null || day.getTime() < from.getTime()) {
      setFrom(day);
      setTo(null);
      return;
    }
    setTo(day);
  };

  const firstDayOfWeek = resolveFirstDayOfWeek(settings.firstDayOfWeek, settings.locale);
  const cells = monthGrid(month, firstDayOfWeek);
  const summary =
    from === null
      ? "Pick the first day"
      : to === null
        ? "Pick the last day"
        : formatDateRange(from, to, settings);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Date range"
      footer={
        <View style={styles.footer}>
          <Button
            label="Cancel"
            variant="ghost"
            onPress={onClose}
            style={styles.footerButton}
          />
          <Button
            label="Apply"
            variant="primary"
            disabled={from === null || to === null}
            onPress={() => {
              if (from === null || to === null) return;
              onSelect({ from: startOfDay(from), to: endOfDay(to) });
            }}
            style={styles.footerButton}
          />
        </View>
      }
    >
      <View>
        <View style={styles.header}>
          <IconButton variant="surface" size="sm" onPress={() => setMonth(addMonths(month, -1))}>
            <CaretLeft size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
          </IconButton>
          <AppText variant="bodyStrong">{formatMonthYear(month, settings)}</AppText>
          <IconButton variant="surface" size="sm" onPress={() => setMonth(addMonths(month, 1))}>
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

        <View style={styles.grid}>
          {cells.map((day, index) => {
            if (day === null) return <View key={`blank-${index}`} style={styles.cell} />;
            const edge =
              (from !== null && isSameDay(day, from)) || (to !== null && isSameDay(day, to));
            const inside = isWithinDays(day, from, to);
            return (
              <Pressable
                key={day.toISOString()}
                onPress={() => pick(day)}
                style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
              >
                <View
                  style={[
                    styles.dayShape,
                    inside && styles.dayInRange,
                    edge && styles.dayEdge,
                  ]}
                >
                  <AppText variant="label" color={edge ? "inverseText" : "text"}>
                    {String(day.getDate())}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>

        <AppText variant="caption" color="textSecondary" style={styles.summary}>
          {summary}
        </AppText>
      </View>
    </BottomSheet>
  );
}
