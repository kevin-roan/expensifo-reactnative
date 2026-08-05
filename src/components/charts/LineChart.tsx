import { useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";

import { AppText } from "@/components/ui";
import type { LineSeries } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import { axisLabels, gridLines, smoothPath, toPoints, valueScale } from "./chartScale";
import { createStyles } from "./LineChart.styles";

type LineChartProps = {
  series: LineSeries[];
  height?: number;
  yAxisLabels?: string[];
  style?: ViewStyle;
};

const AXIS_LABEL_ROWS = 5;

export function LineChart({ series, height, yAxisLabels, style }: LineChartProps) {
  const theme = useTheme();
  const canvasHeight = height ?? theme.layout.chart.lineHeight;
  const styles = useThemedStyles(createStyles);
  const [plotWidth, setPlotWidth] = useState(0);

  const onPlotLayout = (event: LayoutChangeEvent) => {
    setPlotWidth(event.nativeEvent.layout.width);
  };

  const populated = series.filter((entry) => entry.points.length > 0);
  if (populated.length === 0) {
    return <View style={[styles.root, { height: canvasHeight }, style]} />;
  }

  const scale = valueScale(
    populated.flatMap((entry) => entry.points.map((point) => point.value)),
  );
  const labels = yAxisLabels ?? axisLabels(scale, AXIS_LABEL_ROWS);
  const plotHeight = Math.max(0, canvasHeight - theme.spacing.xl);
  const rows = gridLines(labels.length, plotHeight);

  const axisSeries =
    populated.find((entry) => entry.emphasis === "primary") ?? (populated[0] as LineSeries);
  const cellWidth = plotWidth / Math.max(1, axisSeries.points.length);

  const geometry = populated.map((entry) => ({
    entry,
    points: toPoints(
      entry.points.map((point) => point.value),
      plotWidth,
      plotHeight,
      scale,
    ),
  }));
  const primary = geometry.find((item) => item.entry.emphasis === "primary");
  const lastPoint = primary?.points[primary.points.length - 1];
  const axisPoints =
    geometry.find((item) => item.entry.key === axisSeries.key)?.points ?? [];

  return (
    <View style={[styles.root, style]}>
      <View style={styles.row}>
        <View style={styles.plotColumn} onLayout={onPlotLayout}>
          {plotWidth > 0 ? (
            <Svg width={plotWidth} height={plotHeight}>
              {rows.map((y) => (
                <Line
                  key={`grid-${y}`}
                  x1={0}
                  y1={y}
                  x2={plotWidth}
                  y2={y}
                  stroke={theme.colors.border}
                  strokeWidth={theme.spacing.xxs / 2}
                />
              ))}

              {geometry.map(({ entry, points }) => {
                const isPrimary = entry.emphasis === "primary";
                return (
                  <Path
                    key={entry.key}
                    d={smoothPath(points)}
                    fill="none"
                    stroke={isPrimary ? theme.colors.accent : theme.colors.textTertiary}
                    strokeWidth={isPrimary ? theme.spacing.xxs : theme.spacing.xxs / 2}
                    strokeLinecap="round"
                    strokeDasharray={
                      isPrimary ? undefined : `${theme.spacing.xs},${theme.spacing.xs}`
                    }
                  />
                );
              })}

              {lastPoint ? (
                <Circle
                  cx={lastPoint.x}
                  cy={lastPoint.y}
                  r={theme.spacing.xs}
                  fill={theme.colors.accent}
                  stroke={theme.colors.background}
                  strokeWidth={theme.spacing.xxs / 2}
                />
              ) : null}
            </Svg>
          ) : null}

          <View style={[styles.xAxis, { height: theme.spacing.lg }]}>
            {axisSeries.points.map((point, index) => (
              <View
                key={`${point.label}-${index}`}
                style={[
                  styles.xAxisLabel,
                  { width: cellWidth, left: (axisPoints[index]?.x ?? 0) - cellWidth / 2 },
                ]}
              >
                <AppText variant="caption" color="textTertiary" align="center">
                  {point.label}
                </AppText>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.yAxis, { height: plotHeight }]}>
          {labels.map((label) => (
            <AppText key={label} variant="caption" color="textTertiary">
              {label}
            </AppText>
          ))}
        </View>
      </View>
    </View>
  );
}
