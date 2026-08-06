import type { ReactNode } from "react";
import { Platform, View, type ViewStyle } from "react-native";
import { Stack } from "expo-router";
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
  /**
   * Force the drawn row even on iOS. Set it on screens that sit outside a native
   * stack — the four tabs — or whose back control drives screen state rather
   * than the navigator, which a native back button cannot express.
   */
  drawn?: boolean;
  style?: ViewStyle;
};

/**
 * The screen's title bar, in whichever form the platform expects.
 *
 * On iOS the bar is the native stack's own: it brings the system chevron, the
 * interactive pop gesture and the title transition, none of which are worth
 * reimplementing. This component only declares its options and reserves the
 * height it floats over — the header is transparent and carries no fill, so the
 * screen's background stays the only one on screen.
 *
 * On Android the platform header is a Material app bar that fights the design,
 * so the row below is drawn instead. Both forms take the same props.
 */
export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
  centered = false,
  drawn = false,
  style,
}: ScreenHeaderProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  if (Platform.OS === "ios" && !drawn) {
    return (
      <>
        <Stack.Screen
          options={{
            headerShown: true,
            // Floating and unfilled: no bar background, no hairline, no blur.
            headerTransparent: true,
            headerShadowVisible: false,
            headerStyle: { backgroundColor: "transparent" },
            headerBlurEffect: undefined,
            headerTintColor: theme.colors.icon,
            title: title ?? "",
            headerTitleStyle: {
              color: theme.colors.text,
              fontFamily: theme.typography.h3.fontFamily,
              fontSize: theme.typography.h3.fontSize,
            },
            // A subtitle is not a native affordance, so that pair is drawn.
            headerTitle: subtitle
              ? () => (
                  <View style={styles.nativeTitle}>
                    <AppText variant="h3" numberOfLines={1} align="center">
                      {title}
                    </AppText>
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      numberOfLines={1}
                      align="center"
                    >
                      {subtitle}
                    </AppText>
                  </View>
                )
              : undefined,
            // No `onBack` means the screen refuses to be left — a CSV import
            // mid-run — so the swipe goes with the chevron.
            headerBackVisible: onBack !== undefined,
            headerBackButtonDisplayMode: "minimal",
            gestureEnabled: onBack !== undefined,
            headerRight: right ? () => <View style={styles.right}>{right}</View> : undefined,
          }}
        />
        <View style={styles.nativeSpacer} />
      </>
    );
  }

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
