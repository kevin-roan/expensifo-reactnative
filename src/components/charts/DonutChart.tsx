import { View, type ViewStyle } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

import { AppText } from "@/components/ui";
import type { PieSlice } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import { greyRamp } from "./chartScale";
import { createStyles } from "./DonutChart.styles";

type DonutChartProps = {
  slices: PieSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerCaption?: string;
  style?: ViewStyle;
};

export function DonutChart({
  slices,
  size = 180,
  thickness = 22,
  centerLabel,
  centerCaption,
  style,
}: DonutChartProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.share), 0);
  const ramp = greyRamp(theme.colors.text, theme.colors.surfaceSunken, slices.length);
  const gap = slices.length > 1 ? theme.spacing.xxs : 0;

  let offset = 0;

  return (
    <View style={[styles.root, { width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={theme.colors.surfaceSunken}
            strokeWidth={thickness}
          />
          {slices.map((slice, index) => {
            const share = total > 0 ? Math.max(0, slice.share) / total : 0;
            const length = Math.max(0, share * circumference - gap);
            const dashOffset = -offset;
            offset += share * circumference;

            return (
              <Circle
                key={slice.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={ramp[index] ?? theme.colors.text}
                strokeWidth={thickness}
                strokeLinecap="butt"
                strokeDasharray={`${length},${circumference}`}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </G>
      </Svg>

      {centerLabel || centerCaption ? (
        <View style={styles.center} pointerEvents="none">
          {centerLabel ? (
            <AppText variant="h3" align="center" numberOfLines={1}>
              {centerLabel}
            </AppText>
          ) : null}
          {centerCaption ? (
            <AppText variant="caption" color="textSecondary" align="center" numberOfLines={2}>
              {centerCaption}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
