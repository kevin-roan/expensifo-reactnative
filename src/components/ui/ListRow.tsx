import type { ReactNode } from "react";
import {
  Pressable,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { CaretRight } from "phosphor-react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { createStyles } from "./ListRow.styles";

type ListRowProps = {
  title: string;
  subtitle?: string;
  /** Leading slot — icon tile, avatar, checkbox. */
  left?: ReactNode;
  /** Trailing slot — amount, toggle, value text. */
  right?: ReactNode;
  /** Overrides the title's face — a row whose choice IS a typeface. */
  titleStyle?: StyleProp<TextStyle>;
  /** Overrides the subtitle's face, for the same reason. */
  subtitleStyle?: StyleProp<TextStyle>;
  showChevron?: boolean;
  onPress?: () => void;
  variant?: "plain" | "card";
  style?: ViewStyle;
};

export function ListRow({
  title,
  subtitle,
  left,
  right,
  titleStyle,
  subtitleStyle,
  showChevron = false,
  onPress,
  variant = "plain",
  style,
}: ListRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const base = [styles.row, variant === "card" && styles.card];

  const content = (
    <>
      {left}
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1} style={titleStyle}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            variant="caption"
            color="textSecondary"
            numberOfLines={1}
            style={subtitleStyle}
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
      {showChevron ? (
        <CaretRight size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
      ) : null}
    </>
  );

  if (!onPress) {
    return <View style={[...base, style]}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [...base, pressed && styles.pressed, style]}
    >
      {content}
    </Pressable>
  );
}
