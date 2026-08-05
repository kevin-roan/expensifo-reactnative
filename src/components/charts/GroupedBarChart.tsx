import { useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import Svg, { G, Line, Rect } from "react-native-svg";

import { AppText } from "@/components/ui";
import type { BarDatum } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import { axisLabels, bandCenter, gridLines, toPixelY, valueScale } from "./chartScale";
import { createStyles } from "./GroupedBarChart.styles";

type GroupedBarChartProps = {
  data: BarDatum[];
  height?: number;
  yAxisLabels?: string[];
  style?: ViewStyle;
};

const AXIS_LABEL_ROWS = 5;

export function GroupedBarChart({
  data,
  height = 200,
  yAxisLabels,
  style,
}: GroupedBarChartProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [plotWidth, setPlotWidth] = useState(0);

  const onPlotLayout = (event: LayoutChangeEvent) => {
    setPlotWidth(event.nativeEvent.layout.width);
  };

  if (data.length === 0) {
    return <View style={[styles.root, { height }, style]} />;
  }

  const scale = valueScale(data.flatMap((datum) => [datum.incomeValue, datum.expenseValue]));
  const labels = yAxisLabels ?? axisLabels(scale, AXIS_LABEL_ROWS);
  const plotHeight = Math.max(0, height - theme.spacing.xl);
  const rows = gridLines(labels.length, plotHeight);

  const band = plotWidth > 0 ? plotWidth / data.length : 0;
  const barWidth = Math.max(theme.spacing.xs, band * 0.26);
  const pairGap = theme.spacing.xxs;
  const groupWidth = barWidth * 2 + pairGap;

  return (
    <View style={[styles.root, style]}>
      <View style={styles.row}>
        <View style={[styles.yAxis, { height: plotHeight }]}>
          {labels.map((label) => (
            <AppText key={label} variant="caption" color="textTertiary">
              {label}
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

              {data.map((datum, index) => {
                const center = bandCenter(index, data.length, plotWidth);
                const left = center - groupWidth / 2;
                const incomeY = toPixelY(datum.incomeValue, scale, plotHeight);
                const expenseY = toPixelY(datum.expenseValue, scale, plotHeight);

                return (
                  <G key={datum.label}>
                    <Rect
                      x={left}
                      y={incomeY}
                      width={barWidth}
                      height={Math.max(theme.spacing.xxs / 2, plotHeight - incomeY)}
                      rx={theme.radius.xs}
                      fill={theme.colors.accent}
                    />
                    <Rect
                      x={left + barWidth + pairGap}
                      y={expenseY}
                      width={barWidth}
                      height={Math.max(theme.spacing.xxs / 2, plotHeight - expenseY)}
                      rx={theme.radius.xs}
                      fill={theme.colors.textDisabled}
                    />
                  </G>
                );
              })}
            </Svg>
          ) : null}

          <View style={styles.xAxis}>
            {data.map((datum) => (
              <View key={datum.label} style={styles.xAxisCell}>
                <AppText variant="caption" color="textTertiary" align="center">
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
