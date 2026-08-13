import { View, type ViewStyle } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

import { AppText } from "@/components/ui";
import type { PieSlice } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import { colorRamp } from "./chartScale";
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
  size: sizeProp,
  thickness: thicknessProp,
  centerLabel,
  centerCaption,
  style,
}: DonutChartProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const size = sizeProp ?? theme.layout.chart.donutSize;
  const thickness = thicknessProp ?? theme.layout.chart.donutThickness;

  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.share), 0);
  /**
   * The ramp ends at `seriesTo`, which stops well short of the track colour:
   * walking all the way to `surfaceSunken` makes the smallest slice — the
   * aggregated "Others" tail, always drawn last — the same tone as the ring it
   * sits on, so the chart silently loses its final segment.
   */
  const ramp = colorRamp(theme.colors.seriesFrom, theme.colors.seriesTo, slices.length);
  const gap = slices.length > 1 ? theme.spacing.xxs : 0;

  // Each arc starts where its predecessors ended, so the offsets are the
  // running sum of the shares before it — precomputed rather than accumulated
  // inside the map below.
  const shares = slices.map((slice) =>
    total > 0 ? Math.max(0, slice.share) / total : 0,
  );
  const offsets = shares.map((_, index) =>
    shares.slice(0, index).reduce((sum, share) => sum + share, 0),
  );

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
            const length = Math.max(0, (shares[index] ?? 0) * circumference - gap);
            const dashOffset = -(offsets[index] ?? 0) * circumference;

            return (
              <Circle
                key={slice.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={ramp[index] ?? theme.colors.seriesFrom}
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
        <View
          style={[
            styles.center,
            { paddingHorizontal: thickness + theme.spacing.sm },
          ]}
          pointerEvents="none"
        >
          {centerLabel ? (
            // The centre of the donut is the period total — money, so mono.
            <AppText variant="amount" align="center" numberOfLines={1}>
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
