import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus } from "phosphor-react-native";

import { useTabFabSpin } from "@/store/tabFab";
import { useTheme } from "@/theme";

type FloatingAddButtonProps = {
  onPress: () => void;
  /** Animated out instead of unmounted, so the button keeps its place. */
  visible?: boolean;
  /** Extra clearance below the button — the tab bar's own height, on a tab. */
  offsetBottom?: number;
};

/** Edge the button is scaled down to while hidden. */
const HIDDEN_SCALE = 0.7;

/** Degrees per spin bump — the categories tab's Expenses ⇄ Income flip. */
const HALF_TURN = 180;

/**
 * Floating add action, pinned to the bottom-right corner of the safe area.
 *
 * The offset has to come from the insets, not from a constant: a screen runs
 * full-bleed under whatever the system draws at the bottom, so the bottom of
 * this button's container is the bottom of the display. `insets.bottom` is what
 * the home indicator or navigation bar claims, `offsetBottom` is what a tab bar
 * adds on top of it, and the button clears both by the standard gutter — the
 * same one it is held off the right edge by, so it sits in a true corner.
 */
export function FloatingAddButton({
  onPress,
  visible = true,
  offsetBottom = 0,
}: FloatingAddButtonProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const spin = useTabFabSpin();

  const shown = useSharedValue(visible ? 1 : 0);
  // Seeded with the settled angle, so mounting mid-count does not replay spins.
  const rotation = useSharedValue(spin * HALF_TURN);

  useEffect(() => {
    shown.value = withSpring(visible ? 1 : 0, theme.motion.springs.control);
  }, [shown, visible, theme.motion.springs.control]);

  useEffect(() => {
    rotation.value = withTiming(spin * HALF_TURN, {
      duration: theme.motion.durations.base,
      easing: theme.motion.easings.standard,
    });
  }, [rotation, spin, theme.motion.durations.base, theme.motion.easings.standard]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [
      { scale: HIDDEN_SCALE + (1 - HIDDEN_SCALE) * shown.value },
      { rotate: `${rotation.value}deg` },
    ],
  }));

  return (
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      style={[
        styles.fab,
        {
          right: theme.layout.screenPadding,
          bottom: insets.bottom + offsetBottom + theme.layout.screenPadding,
        },
        animatedStyle,
      ]}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          {
            width: theme.layout.fabSize,
            height: theme.layout.fabSize,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.accent,
          },
          theme.elevation.high as object,
          pressed && { opacity: theme.opacity.pressed },
        ]}
      >
        <Plus size={theme.iconSize.lg} color={theme.colors.onAccent} weight="bold" />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
});
