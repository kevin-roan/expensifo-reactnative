import { useEffect, type ReactNode } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { motionDistance, timings } from "@/theme";

type ChartRevealProps = {
  /** Changing this replays the reveal — pass the series identity. */
  signature: string;
  children: ReactNode;
};

/** Fades and lifts a chart into place with the shared `timings.chart` curve. */
export function ChartReveal({ signature, children }: ChartRevealProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, timings.chart);
  }, [signature, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * motionDistance.sm }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}
