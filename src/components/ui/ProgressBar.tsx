import { View, type ViewStyle } from "react-native";

import { useThemedStyles } from "@/theme";
import { createStyles } from "./ProgressBar.styles";

type ProgressBarProps = {
  /** 0 – 1 */
  progress: number;
  /** Override the track height; pass a spacing token, never a raw pixel. */
  height?: number;
  style?: ViewStyle;
};

export function ProgressBar({ progress, height, style }: ProgressBarProps) {
  const styles = useThemedStyles(createStyles);
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View style={[styles.track, height === undefined ? null : { height }, style]}>
      <View style={[styles.fill, { width: `${clamped * 100}%` }]} />
    </View>
  );
}
