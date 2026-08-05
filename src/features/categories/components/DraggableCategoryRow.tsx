import { useEffect } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { DotsSixVertical } from "phosphor-react-native";

import { motion, useTheme, useThemedStyles } from "@/theme";

import type { CategoryRowView } from "../types";
import { CategoryRow } from "./CategoryRow";
import { createStyles } from "./DraggableCategoryRow.styles";

type DraggableCategoryRowProps = {
  row: CategoryRowView;
  index: number;
  count: number;
  rowHeight: number;
  dragging: boolean;
  onDragStart: () => void;
  onMove: (toIndex: number) => void;
  onDragEnd: () => void;
  onPress: () => void;
};

/** How long the handle must be held before the drag takes over the scroll. */
const LONG_PRESS_MS = 120;

/**
 * A row that can be dragged by its handle. The handle — not the whole row —
 * owns the gesture, so a plain tap still opens the editor, and the gesture
 * activates after a short hold so a vertical swipe scrolls the list instead.
 */
export function DraggableCategoryRow({
  row,
  index,
  count,
  rowHeight,
  dragging,
  onDragStart,
  onMove,
  onDragEnd,
  onPress,
}: DraggableCategoryRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const translateY = useSharedValue(index * rowHeight);
  const startY = useSharedValue(0);
  const currentIndex = useSharedValue(index);
  // A long press that never became a drag must not write an order back.
  const active = useSharedValue(false);

  const pan = Gesture.Pan()
    .activateAfterLongPress(LONG_PRESS_MS)
    .onStart(() => {
      active.value = true;
      startY.value = translateY.value;
      runOnJS(onDragStart)();
    })
    .onUpdate((event) => {
      translateY.value = startY.value + event.translationY;
      const slot = Math.round(translateY.value / rowHeight);
      const next = Math.min(Math.max(slot, 0), count - 1);
      if (next !== currentIndex.value) {
        currentIndex.value = next;
        runOnJS(onMove)(next);
      }
    })
    .onFinalize(() => {
      if (!active.value) return;
      active.value = false;
      translateY.value = withTiming(currentIndex.value * rowHeight, motion.timings.enter);
      runOnJS(onDragEnd)();
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // A row that is not under the finger animates to whatever slot it now holds.
  // Declared after the gesture, and writing through Reanimated's `set` rather
  // than the `value` setter, because a shared value read by an animated style
  // is no longer assignable from the JS thread's point of view.
  useEffect(() => {
    currentIndex.set(index);
    if (!dragging) {
      translateY.set(withTiming(index * rowHeight, motion.timings.enter));
    }
  }, [index, rowHeight, dragging, currentIndex, translateY]);

  return (
    <Animated.View
      style={[styles.row, { height: rowHeight }, animatedStyle, dragging && styles.lifted]}
    >
      <CategoryRow
        row={row}
        onPress={onPress}
        height={rowHeight}
        handle={
          <GestureDetector gesture={pan}>
            <View style={styles.handle} hitSlop={theme.layout.hitSlop}>
              <DotsSixVertical
                size={theme.iconSize.md}
                color={theme.colors.iconMuted}
                weight="bold"
              />
            </View>
          </GestureDetector>
        }
      />
    </Animated.View>
  );
}
