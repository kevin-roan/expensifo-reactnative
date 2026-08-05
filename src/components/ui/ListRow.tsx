import type { ReactNode } from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { CaretRight } from "phosphor-react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";

type ListRowProps = {
  title: string;
  subtitle?: string;
  /** Leading slot — icon tile, avatar, checkbox. */
  left?: ReactNode;
  /** Trailing slot — amount, toggle, value text. */
  right?: ReactNode;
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
  showChevron = false,
  onPress,
  variant = "plain",
  style,
}: ListRowProps) {
  const theme = useTheme();

  const containerStyle: ViewStyle = {
    minHeight: theme.layout.rowMinHeight,
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    ...(variant === "card"
      ? {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.lg,
          paddingHorizontal: theme.spacing.lg,
        }
      : {}),
  };

  const content = (
    <>
      {left}
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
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
    return <View style={[styles.row, containerStyle, style]}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        containerStyle,
        pressed && { opacity: theme.opacity.pressed },
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  body: { flex: 1, gap: 2 },
});
