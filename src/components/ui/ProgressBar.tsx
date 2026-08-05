import { View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";

type ProgressBarProps = {
  /** 0 – 1 */
  progress: number;
  height?: number;
  style?: ViewStyle;
};

export function ProgressBar({ progress, height = 6, style }: ProgressBarProps) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View
      style={[
        {
          height,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.surfaceSunken,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          height: "100%",
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.accent,
        }}
      />
    </View>
  );
}
