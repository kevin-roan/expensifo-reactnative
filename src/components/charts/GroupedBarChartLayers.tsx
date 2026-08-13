import { View } from "react-native";
import { G, Line, Path } from "react-native-svg";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./GroupedBarChart.styles";

/** The overlay's soft area fill, exactly the reference combo chart's. */
const OVERLAY_AREA_OPACITY = 0.1;

/**
 * The cumulative line riding ON the bars — the reference's combo chart —
 * with the soft area fill it draws under it. Rendered inside the plot's Svg.
 */
export function OverlayLineLayer({ line, area }: { line: string; area: string }) {
  const theme = useTheme();
  return (
    <G>
      <Path d={area} fill={theme.colors.accent} fillOpacity={OVERLAY_AREA_OPACITY} />
      <Path
        d={line}
        fill="none"
        stroke={theme.colors.accent}
        strokeWidth={theme.spacing.xxs}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
  );
}

/** The reference's dashed Average annotation, painted over the bars. */
export function AnnotationLineLayer({ y, width }: { y: number; width: number }) {
  const theme = useTheme();
  return (
    <Line
      x1={0}
      y1={y}
      x2={width}
      y2={y}
      stroke={theme.colors.textSecondary}
      strokeWidth={theme.spacing.xxs / 2}
      strokeDasharray={`${theme.spacing.xs},${theme.spacing.xs}`}
    />
  );
}

/** The annotation's end label, floated just above its line inside the plot. */
export function AnnotationLabel({ y, label }: { y: number; label: string }) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const labelLine = theme.typography.caption.lineHeight ?? 0;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.annotationLabel,
        { top: Math.max(0, y - labelLine - theme.spacing.xxs) },
      ]}
    >
      <AppText variant="caption" color="textSecondary" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}
