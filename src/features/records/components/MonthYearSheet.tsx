import { useState } from "react";
import { Pressable, View } from "react-native";
import { CaretLeft, CaretRight } from "phosphor-react-native";

import { AppText, BottomSheet, IconButton } from "@/components/ui";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useAppLocale } from "@/store/preferences";
import { endOfMonth, endOfYear, startOfMonth, startOfYear } from "@/lib/format";
import type { DateInterval } from "@/lib/format";
import { useTheme, useThemedStyles } from "@/theme";

import { monthNames, yearPage } from "./calendarGrid";
import { createStyles } from "./MonthYearSheet.styles";

type MonthYearSheetProps = {
  visible: boolean;
  /** "month" picks a month of a year; "year" picks a whole year. */
  mode: "month" | "year";
  /** The period currently shown, so the sheet opens where the user is. */
  anchor: Date;
  onSelect: (interval: DateInterval) => void;
  onClose: () => void;
};

/** A month grid or a twelve-year page, whichever period the user chose. */
export function MonthYearSheet({
  visible,
  mode,
  anchor,
  onSelect,
  onClose,
}: MonthYearSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const locale = useAppLocale();
  const [year, setYear] = useState(() => anchor.getFullYear());

  // Re-open on the period the list is showing, not wherever it was left.
  useSeedOnOpen(visible, () => setYear(anchor.getFullYear()));

  const years = yearPage(year);
  const step = mode === "month" ? 1 : 12;
  const heading =
    mode === "month" ? String(year) : `${years[0]} – ${years[years.length - 1]}`;

  const cells =
    mode === "month"
      ? monthNames(locale).map((label, index) => ({
          key: `${year}-${index}`,
          label,
          selected: year === anchor.getFullYear() && index === anchor.getMonth(),
          pick: () => {
            const day = new Date(year, index, 1);
            onSelect({ from: startOfMonth(day), to: endOfMonth(day) });
          },
        }))
      : years.map((value) => ({
          key: String(value),
          label: String(value),
          selected: value === anchor.getFullYear(),
          pick: () => {
            const day = new Date(value, 0, 1);
            onSelect({ from: startOfYear(day), to: endOfYear(day) });
          },
        }));

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={mode === "month" ? "Pick a month" : "Pick a year"}
    >
      <View>
        <View style={styles.header}>
          <IconButton variant="surface" size="sm" onPress={() => setYear(year - step)}>
            <CaretLeft size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
          </IconButton>
          <AppText variant="bodyStrong">{heading}</AppText>
          <IconButton variant="surface" size="sm" onPress={() => setYear(year + step)}>
            <CaretRight size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
          </IconButton>
        </View>

        <View style={styles.grid}>
          {cells.map((cell) => (
            <Pressable
              key={cell.key}
              onPress={cell.pick}
              style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
            >
              <View style={[styles.shape, cell.selected && styles.shapeSelected]}>
                <AppText variant="label" color={cell.selected ? "inverseText" : "text"}>
                  {cell.label}
                </AppText>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </BottomSheet>
  );
}
