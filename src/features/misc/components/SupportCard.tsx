import { View } from "react-native";
import { CaretRight, type IconProps } from "phosphor-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import type { ComponentType } from "react";

import { AppText, Card } from "@/components/ui";
import { motion, useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./SupportCard.styles";

type SupportCardProps = {
  icon: ComponentType<IconProps>;
  title: string;
  subtitle: string;
  onPress: () => void;
  /** Position in the list, used for the staggered entrance. */
  index?: number;
};

/** Support option: leading icon tile, title, subtitle and a chevron; opens a link. */
export function SupportCard({
  icon: Icon,
  title,
  subtitle,
  onPress,
  index = 0,
}: SupportCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Animated.View
      entering={FadeInDown.duration(motion.durations.base)
        .easing(motion.easings.out)
        .delay(motion.staggerDelay(index))}
    >
      <Card variant="outline" radiusKey="lg" style={styles.card} onPress={onPress}>
        <View style={styles.tile}>
          <Icon size={theme.iconSize.md} color={theme.colors.icon} weight="regular" />
        </View>
        <View style={styles.body}>
          <AppText variant="bodyStrong">{title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        </View>
        <CaretRight
          size={theme.iconSize.sm}
          color={theme.colors.iconMuted}
          weight="bold"
        />
      </Card>
    </Animated.View>
  );
}
