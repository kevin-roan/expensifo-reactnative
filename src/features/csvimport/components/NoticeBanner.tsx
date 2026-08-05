import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Info, WarningCircle } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { motion, useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./NoticeBanner.styles";

type NoticeBannerProps = {
  /** One line, or several rendered as a bulleted stack. */
  messages: string | readonly string[];
  tone?: "info" | "alert";
};

/** Inline explanation block — errors, warnings and the duplicate notice. */
export function NoticeBanner({ messages, tone = "info" }: NoticeBannerProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const lines = typeof messages === "string" ? [messages] : messages;
  if (lines.length === 0) return null;

  const Icon = tone === "alert" ? WarningCircle : Info;

  return (
    <Animated.View
      entering={FadeIn.duration(motion.durations.fast)}
      style={[styles.banner, tone === "alert" && styles.alert]}
    >
      <Icon size={theme.iconSize.sm} color={theme.colors.icon} weight="regular" />
      <View style={styles.body}>
        {lines.map((line) => (
          <AppText
            key={line}
            variant={tone === "alert" ? "labelStrong" : "caption"}
            color={tone === "alert" ? "text" : "textSecondary"}
          >
            {line}
          </AppText>
        ))}
      </View>
    </Animated.View>
  );
}
