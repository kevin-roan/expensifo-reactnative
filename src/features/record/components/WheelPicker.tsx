import { useEffect, useRef } from "react";
import {
  Pressable,
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./WheelPicker.styles";

type WheelPickerProps = {
  label: string;
  /** Every selectable value, in order; the index is the row. */
  values: readonly number[];
  /** Renders one value — zero padding, a unit suffix, whatever the caller wants. */
  format: (value: number) => string;
  value: number;
  onChange: (value: number) => void;
};

/** Rows visible at once. An odd count keeps the selected row in the middle. */
const VISIBLE = 5;

/**
 * One column of a wheel picker: a snapping strip with the chosen value held in
 * a band at its centre.
 *
 * It replaces a horizontal row of chips, which needed sixty taps' worth of
 * dragging to reach a minute and never showed where in the range you were.
 * Every row is also a plain button, so the value can be picked by tapping it —
 * a screen reader, or a shaky thumb, never has to land a flick.
 */
export function WheelPicker({ label, values, format, value, onChange }: WheelPickerProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const scroller = useRef<ScrollView>(null);
  const itemHeight = theme.layout.tile.md;
  const index = Math.max(0, values.indexOf(value));

  // Follows the value when it is set from outside — the sheet re-seeding on
  // open, or a row being tapped rather than scrolled to.
  useEffect(() => {
    scroller.current?.scrollTo({ y: index * itemHeight, animated: true });
  }, [index, itemHeight]);

  const onSettle = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const landed = Math.round(event.nativeEvent.contentOffset.y / itemHeight);
    const next = values[Math.min(Math.max(landed, 0), values.length - 1)];
    if (next !== undefined && next !== value) onChange(next);
  };

  return (
    <View style={styles.column}>
      <AppText variant="caption" color="textTertiary">
        {label}
      </AppText>
      <View style={{ height: itemHeight * VISIBLE }}>
        {/* The band marks where the wheel reads from; it is scenery, so it
            never takes a touch away from the rows sliding under it. */}
        <View
          pointerEvents="none"
          style={[styles.band, { height: itemHeight, top: itemHeight * 2 }]}
        />
        <ScrollView
          ref={scroller}
          showsVerticalScrollIndicator={false}
          snapToInterval={itemHeight}
          decelerationRate="fast"
          contentOffset={{ x: 0, y: index * itemHeight }}
          onMomentumScrollEnd={onSettle}
          contentContainerStyle={{ paddingVertical: itemHeight * 2 }}
        >
          {values.map((candidate) => {
            const selected = candidate === value;
            return (
              <Pressable
                key={candidate}
                onPress={() => onChange(candidate)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${label} ${format(candidate)}`}
                style={[styles.item, { height: itemHeight }]}
              >
                <AppText
                  variant={selected ? "amountLarge" : "amount"}
                  color={selected ? "text" : "textTertiary"}
                >
                  {format(candidate)}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}
