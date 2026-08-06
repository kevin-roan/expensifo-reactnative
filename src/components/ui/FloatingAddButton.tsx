import { Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus } from "phosphor-react-native";

import { useTheme } from "@/theme";

type FloatingAddButtonProps = {
  onPress: () => void;
};

/**
 * Floating add action, pinned to the bottom-right corner of the safe area.
 *
 * The offset has to come from the insets, not from a constant: a tab screen
 * runs full-bleed underneath the native tab bar, so the bottom of this
 * button's container is the bottom of the display, not the bottom of the
 * content. `insets.bottom` is what the bar and the home indicator together
 * claim, and the button clears it by the standard gutter — the same one it is
 * held off the right edge by, so it sits in a true corner.
 */
export function FloatingAddButton({ onPress }: FloatingAddButtonProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.fab,
        {
          width: theme.layout.fabSize,
          height: theme.layout.fabSize,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.accent,
          right: theme.layout.screenPadding,
          bottom: insets.bottom + theme.layout.screenPadding,
        },
        theme.elevation.high as object,
        pressed && { opacity: theme.opacity.pressed },
      ]}
    >
      <Plus size={theme.iconSize.lg} color={theme.colors.onAccent} weight="bold" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
});
