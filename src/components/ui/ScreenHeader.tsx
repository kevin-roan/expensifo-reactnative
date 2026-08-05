import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { CaretLeft } from "phosphor-react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { IconButton } from "./IconButton";

type ScreenHeaderProps = {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  /** Trailing action slot — one or two icon buttons. */
  right?: ReactNode;
  /** Centre the title (modal style) instead of left-aligning it. */
  centered?: boolean;
  style?: ViewStyle;
};

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
  centered = false,
  style,
}: ScreenHeaderProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          minHeight: theme.layout.headerHeight,
          gap: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        },
        style,
      ]}
    >
      {onBack ? (
        <IconButton onPress={onBack} variant="surface">
          <CaretLeft size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
      ) : null}
      <View style={[styles.body, centered && styles.centered]}>
        {title ? (
          <AppText variant="h3" numberOfLines={1} align={centered ? "center" : "left"}>
            {title}
          </AppText>
        ) : null}
        {subtitle ? (
          <AppText
            variant="caption"
            color="textSecondary"
            numberOfLines={1}
            align={centered ? "center" : "left"}
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
      {centered && onBack && !right ? <View style={styles.spacer} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  body: { flex: 1, gap: 2 },
  centered: { alignItems: "center" },
  right: { flexDirection: "row", alignItems: "center", gap: 8 },
  spacer: { width: 42 },
});
