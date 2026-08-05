import { useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";

import type { LinePoint } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import { smoothPath, toPoints, valueScale } from "./chartScale";
import { createStyles } from "./Sparkline.styles";

type SparklineProps = {
  points: LinePoint[];
  height?: number;
  width?: number;
  style?: ViewStyle;
};

export function Sparkline({ points, height = 40, width, style }: SparklineProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [measuredWidth, setMeasuredWidth] = useState(0);

  const onLayout = (event: LayoutChangeEvent) => {
    setMeasuredWidth(event.nativeEvent.layout.width);
  };

  const resolvedWidth = width ?? measuredWidth;
  const stroke = theme.spacing.xxs;
  const inner = Math.max(0, height - stroke);
  const values = points.map((point) => point.value);
  const scale = valueScale(values);

  return (
    <View
      style={[styles.root, { height }, width === undefined ? null : { width }, style]}
      onLayout={width === undefined ? onLayout : undefined}
    >
      {points.length > 0 && resolvedWidth > 0 ? (
        <Svg width={resolvedWidth} height={height}>
          <Path
            d={smoothPath(
              toPoints(values, resolvedWidth - stroke, inner, scale).map((point) => ({
                x: point.x + stroke / 2,
                y: point.y + stroke / 2,
              })),
            )}
            fill="none"
            stroke={theme.colors.accent}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}
