import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";

export type Segment = { key: string; label: string };

type SegmentedControlProps = {
  segments: Segment[];
  value: string;
  onChange?: (key: string) => void;
  style?: ViewStyle;
};

export function SegmentedControl({
  segments,
  value,
  onChange,
  style,
}: SegmentedControlProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.pill,
          padding: theme.spacing.xs,
          gap: theme.spacing.xs,
        },
        style,
      ]}
    >
      {segments.map((segment) => {
        const active = segment.key === value;
        return (
          <Pressable
            key={segment.key}
            onPress={onChange ? () => onChange(segment.key) : undefined}
            style={({ pressed }) => [
              styles.item,
              {
                borderRadius: theme.radius.pill,
                paddingVertical: theme.spacing.md,
                backgroundColor: active ? theme.colors.accent : "transparent",
              },
              pressed && !active && { opacity: theme.opacity.pressed },
            ]}
          >
            <AppText
              variant={active ? "bodyStrong" : "bodyMedium"}
              tint={active ? theme.colors.onAccent : theme.colors.textSecondary}
            >
              {segment.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row" },
  item: { flex: 1, alignItems: "center", justifyContent: "center" },
});
