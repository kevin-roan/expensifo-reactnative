import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./ScreenFooter.styles";

type ScreenFooterProps = {
  children: ReactNode;
  /**
   * The first child is a full-bleed panel that supplies its own top padding —
   * the in-app keypad. Without this the footer's own `md` would leave a band of
   * background between the hairline and the panel's tint.
   */
  flush?: boolean;
  style?: ViewStyle;
};

/**
 * The pinned action bar at the bottom of an editor — Save, Apply, the keypad.
 *
 * It is the single owner of that chrome: the screen gutter, the hairline that
 * separates it from the scrolling content, the opaque fill that stops content
 * showing through, and the home-indicator inset. A screen that uses it takes
 * only the `top` safe-area edge, so the bottom inset is counted exactly once.
 */
export function ScreenFooter({ children, flush = false, style }: ScreenFooterProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.footer,
        flush && styles.flush,
        // A home indicator supplies its own breathing room; a device without
        // one still gets a full `xl` below the control.
        { paddingBottom: Math.max(insets.bottom, theme.spacing.sm) + theme.spacing.md },
        style,
      ]}
    >
      {children}
    </View>
  );
}
