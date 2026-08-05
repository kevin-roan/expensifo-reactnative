import { Pressable, StyleSheet } from "react-native";
import { Plus } from "phosphor-react-native";

import { useTheme } from "@/theme";

type FloatingAddButtonProps = {
  onPress: () => void;
};

/** Floating add action pinned to the bottom-right of a tab screen. */
export function FloatingAddButton({ onPress }: FloatingAddButtonProps) {
  const theme = useTheme();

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
          bottom: theme.spacing.xl,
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
