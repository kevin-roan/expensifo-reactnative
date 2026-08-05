import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { CaretLeft } from "phosphor-react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { IconButton } from "./IconButton";
import { createStyles } from "./ScreenHeader.styles";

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
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.row, style]}>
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
