import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { useTheme } from "@/theme";

type ScreenProps = {
  children: ReactNode;
  /** Scroll the content instead of a fixed flex container. */
  scroll?: boolean;
  /** Apply the standard horizontal gutter. */
  padded?: boolean;
  /**
   * Safe-area edges the screen pays for itself. The default pays both, because
   * the app draws edge-to-edge on Android: with only `top`, a screen's last row
   * sits under the navigation bar. Pass `["top"]` on a screen whose
   * `ScreenFooter` pays the bottom inset, so it is counted exactly once.
   */
  edges?: readonly Edge[];
  background?: "background" | "surface" | "inverseSurface";
  contentContainerStyle?: ViewStyle;
  style?: ViewStyle;
  footer?: ReactNode;
};

export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ["top", "bottom"],
  background = "background",
  contentContainerStyle,
  style,
  footer,
}: ScreenProps) {
  const theme = useTheme();

  const paddingStyle: ViewStyle = padded
    ? { paddingHorizontal: theme.layout.screenPadding }
    : {};

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.flex, { backgroundColor: theme.colors[background] }, style]}
    >
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            paddingStyle,
            { paddingBottom: theme.spacing.giant },
            contentContainerStyle,
          ]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, paddingStyle, contentContainerStyle]}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
