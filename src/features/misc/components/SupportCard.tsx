import { View } from "react-native";
import type { IconProps } from "phosphor-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import type { ComponentType } from "react";

import { AppText, Card } from "@/components/ui";
import { motion, useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./SupportCard.styles";

type SupportCardProps = {
  icon: ComponentType<IconProps>;
  title: string;
  subtitle: string;
  /** Position in the list, used for the staggered entrance. */
  index?: number;
};

/**
 * Informational support option: leading icon tile, title and subtitle. This
 * build ships no link, mail or store destination, so the card carries no
 * chevron and no press target — it must not look like it opens anything.
 */
export function SupportCard({ icon: Icon, title, subtitle, index = 0 }: SupportCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Animated.View
      entering={FadeInDown.duration(motion.durations.base)
        .easing(motion.easings.out)
        .delay(motion.staggerDelay(index))}
    >
      <Card variant="outline" radiusKey="lg" style={styles.card}>
        <View style={styles.tile}>
          <Icon size={theme.iconSize.md} color={theme.colors.icon} weight="regular" />
        </View>
        <View style={styles.body}>
          <AppText variant="bodyStrong">{title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        </View>
      </Card>
    </Animated.View>
  );
}
