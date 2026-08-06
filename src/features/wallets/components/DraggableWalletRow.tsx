import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { DotsSixVertical } from "phosphor-react-native";

import { timings } from "@/theme/animations";
import { useTheme, useThemedStyles } from "@/theme";

import type { WalletListItem } from "../types";
import { createStyles } from "./DraggableWalletRow.styles";
import { WalletRow } from "./WalletRow";

type DraggableWalletRowProps = {
  wallet: WalletListItem;
  index: number;
  count: number;
  rowHeight: number;
  /** Fired on release with the slot the row was dropped into. */
  onMove: (from: number, to: number) => void;
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/** A wallet row that follows the finger from its handle while reordering. */
export function DraggableWalletRow({
  wallet,
  index,
  count,
  rowHeight,
  onMove,
}: DraggableWalletRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const offset = useSharedValue(0);
  const lifted = useSharedValue(0);

  const pan = Gesture.Pan()
    // The handle matches the glyph tile it replaces, which is under 44pt — the
    // slop, not a wider tile, brings the target up to size (§3 rule 6).
    .hitSlop({ ...theme.layout.hitSlop })
    .onStart(() => {
      lifted.value = withTiming(1, timings.press);
    })
    .onUpdate((event) => {
      offset.value = event.translationY;
    })
    .onEnd(() => {
      const target = clamp(index + Math.round(offset.value / rowHeight), 0, count - 1);
      offset.value = 0;
      lifted.value = withTiming(0, timings.press);
      if (target !== index) runOnJS(onMove)(index, target);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }, { scale: 1 + lifted.value * 0.02 }],
    zIndex: lifted.value > 0 ? 1 : 0,
    opacity: 1 - lifted.value * (1 - theme.opacity.muted),
  }));

  return (
    <Animated.View style={animatedStyle}>
      <WalletRow
        wallet={wallet}
        handle={
          <GestureDetector gesture={pan}>
            <View style={styles.handle}>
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
