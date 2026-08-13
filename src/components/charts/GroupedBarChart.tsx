import { useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import Svg, { G, Line, Rect } from "react-native-svg";

import { AppText } from "@/components/ui";
import type { BarDatum } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import {
  axisLabels,
  bandCenter,
  bandLinePaths,
  gridLines,
  toPixelY,
  valueScale,
} from "./chartScale";
import { createStyles } from "./GroupedBarChart.styles";
import {
  AnnotationLabel,
  AnnotationLineLayer,
  OverlayLineLayer,
} from "./GroupedBarChartLayers";

/** A horizontal reference line across the plot, with a small end label. */
export type BarAnnotation = { value: number; label: string };

type GroupedBarChartProps = {
  data: BarDatum[];
  height?: number;
  style?: ViewStyle;
  /** Dashed horizontal marker — the reference's "Average" line. */
  annotation?: BarAnnotation;
  /** A line overlaid on the bars, one value per band, sharing both scales. */
  overlayValues?: number[];
};

const AXIS_LABEL_ROWS = 5;

export function GroupedBarChart({
  data,
  height,
  style,
  annotation,
  overlayValues,
}: GroupedBarChartProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const canvasHeight = height ?? theme.layout.chart.barHeight;
  const [plotWidth, setPlotWidth] = useState(0);

  const onPlotLayout = (event: LayoutChangeEvent) => {
    setPlotWidth(event.nativeEvent.layout.width);
  };

  if (data.length === 0) {
    return <View style={[styles.root, { height: canvasHeight }, style]} />;
  }

  // The overlay and the annotation share the bars' y scale — one axis, as the
  // reference's combo chart draws every series on the primary measure axis.
  const scale = valueScale([
    ...data.flatMap((datum) => [datum.incomeValue, datum.expenseValue]),
    ...(overlayValues ?? []),
    ...(annotation ? [annotation.value] : []),
  ]);
  const ticks = axisLabels(scale, AXIS_LABEL_ROWS);
  const plotHeight = Math.max(0, canvasHeight - theme.spacing.xl);
  const rows = gridLines(ticks.length, plotHeight);
  /** Bars grow from zero, which is only the plot floor when nothing is negative. */
  const zeroY = toPixelY(0, scale, plotHeight);
  const minBar = theme.spacing.xxs / 2;

  // A tick reads as belonging to its grid line only when its line box is
  // centred on it. Stretching the axis by one line box and lifting it by half
  // of one does that — both derived from the tick's own type, not guessed.
  const tickLine = theme.typography.amountSmall.lineHeight ?? 0;

  const band = plotWidth > 0 ? plotWidth / data.length : 0;
  const barWidth = Math.max(theme.spacing.xs, band * 0.26);
  const pairGap = theme.spacing.xxs;
  const groupWidth = barWidth * 2 + pairGap;

  const annotationY = annotation ? toPixelY(annotation.value, scale, plotHeight) : 0;
  const overlay =
    overlayValues && overlayValues.length > 0 && plotWidth > 0
      ? bandLinePaths(overlayValues, plotWidth, plotHeight, scale, zeroY)
      : null;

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

              {/* The baseline, drawn only where zero is not the plot floor —
                  without it a chart holding negatives has nothing to read the
                  sign against. */}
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

              {data.map((datum, index) => {
                const center = bandCenter(index, data.length, plotWidth);
                const left = center - groupWidth / 2;

                /**
                 * A bar spans from zero to its value, in whichever direction
                 * that is — anchoring it to the bottom of the plot instead
                 * would draw a negative bar upside down and every positive one
                 * too tall the moment the scale dips below zero.
                 */
                const bar = (value: number) => {
                  const y = toPixelY(value, scale, plotHeight);
                  return { y: Math.min(y, zeroY), height: Math.max(minBar, Math.abs(y - zeroY)) };
                };

                const income = bar(datum.incomeValue);
                const expense = bar(datum.expenseValue);

                return (
                  <G key={datum.label}>
                    {/* A zero value draws nothing: the minimum height exists so a
                        small value stays visible, not so an absent one appears. */}
                    {datum.incomeValue === 0 ? null : (
                      <Rect
                        x={left}
                        y={income.y}
                        width={barWidth}
                        height={income.height}
                        rx={theme.radius.xs}
                        fill={theme.colors.accent}
                      />
                    )}
                    {datum.expenseValue === 0 ? null : (
                      <Rect
                        x={left + barWidth + pairGap}
                        y={expense.y}
                        width={barWidth}
                        height={expense.height}
                        rx={theme.radius.xs}
                        fill={theme.colors.textDisabled}
                      />
                    )}
                  </G>
                );
              })}

              {overlay ? <OverlayLineLayer line={overlay.line} area={overlay.area} /> : null}
              {annotation ? <AnnotationLineLayer y={annotationY} width={plotWidth} /> : null}
            </Svg>
          ) : null}

          {annotation && plotWidth > 0 ? (
            <AnnotationLabel y={annotationY} label={annotation.label} />
          ) : null}

          <View style={styles.xAxis}>
            {data.map((datum) => (
              <View key={datum.label} style={styles.xAxisCell}>
                <AppText
                  variant="caption"
                  color="textTertiary"
                  align="center"
                  numberOfLines={1}
                >
                  {datum.label}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
