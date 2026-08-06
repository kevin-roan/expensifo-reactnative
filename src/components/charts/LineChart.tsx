import { useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";

import { AppText } from "@/components/ui";
import type { LineSeries } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import {
  axisLabels,
  gridLines,
  smoothPath,
  toPixelY,
  toPoints,
  valueScale,
} from "./chartScale";
import { createStyles } from "./LineChart.styles";

type LineChartProps = {
  series: LineSeries[];
  height?: number;
  style?: ViewStyle;
};

const AXIS_LABEL_ROWS = 5;

export function LineChart({ series, height, style }: LineChartProps) {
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
  const ticks = axisLabels(scale, AXIS_LABEL_ROWS);
  const plotHeight = Math.max(0, canvasHeight - theme.spacing.xl);
  const rows = gridLines(ticks.length, plotHeight);
  const zeroY = toPixelY(0, scale, plotHeight);

  // Ticks are centred on their grid lines by stretching the axis one line box
  // and lifting it half of one — both taken from the tick's own type.
  const tickLine = theme.typography.amountSmall.lineHeight ?? 0;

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
        <View
          style={[styles.yAxis, { height: plotHeight + tickLine, top: -tickLine / 2 }]}
        >
          {ticks.map((tick) => (
            <AppText
              key={tick.value}
              variant="amountSmall"
              color="textTertiary"
              numberOfLines={1}
            >
              {tick.label}
            </AppText>
          ))}
        </View>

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

              {/* Zero, whenever the series crosses it. A cumulative balance is
                  only readable against the line it dips below. */}
              {scale.min < 0 ? (
                <Line
                  x1={0}
                  y1={zeroY}
                  x2={plotWidth}
                  y2={zeroY}
                  stroke={theme.colors.textTertiary}
                  strokeWidth={theme.spacing.xxs / 2}
                />
              ) : null}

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

          <View
            style={[
              styles.xAxis,
              // One caption line box tall — the labels are absolutely
              // positioned, so the row cannot size itself.
              { height: theme.typography.caption.lineHeight },
            ]}
          >
            {axisSeries.points.map((point, index) => (
              <View
                key={`${point.label}-${index}`}
                style={[
                  styles.xAxisLabel,
                  { width: cellWidth, left: (axisPoints[index]?.x ?? 0) - cellWidth / 2 },
                ]}
              >
                <AppText
                  variant="caption"
                  color="textTertiary"
                  align="center"
                  numberOfLines={1}
                >
                  {point.label}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
