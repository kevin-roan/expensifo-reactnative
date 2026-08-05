import { Platform, Pressable, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Gear, House, SquaresFour, Wallet } from "phosphor-react-native";
import type { ComponentType } from "react";
import type { IconProps } from "phosphor-react-native";

import { useTheme } from "@/theme";
import { AppText } from "@/components/ui";

const TAB_ICONS: Record<string, ComponentType<IconProps>> = {
  index: House,
  wallets: Wallet,
  categories: SquaresFour,
  settings: Gear,
};

const TAB_LABELS: Record<string, string> = {
  index: "Home",
  wallets: "Wallets",
  categories: "Categories",
  settings: "Settings",
};

/** Four-slot navigation bar, matching the reference app's tabs. */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const routes = state.routes.filter((route) => route.name in TAB_ICONS);

  const content = (
    <View
      style={[
        styles.row,
        {
          height: theme.layout.tabBarHeight,
          paddingHorizontal: theme.spacing.md,
        },
      ]}
    >
      {routes.map((route) => {
        const routeIndex = state.routes.findIndex((item) => item.key === route.key);
        const focused = state.index === routeIndex;
        const Icon = TAB_ICONS[route.name];

        return (
          <Pressable
            key={route.key}
            onPress={() => navigation.navigate(route.name)}
            style={({ pressed }) => [
              styles.tab,
              { gap: theme.spacing.xs },
              pressed && { opacity: theme.opacity.pressed },
            ]}
          >
            <Icon
              size={theme.iconSize.md}
              color={focused ? theme.colors.text : theme.colors.iconMuted}
              weight={focused ? "fill" : "regular"}
            />
            <AppText
              variant="caption"
              tint={focused ? theme.colors.text : theme.colors.textTertiary}
            >
              {TAB_LABELS[route.name]}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={{ paddingBottom: insets.bottom }}>
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={theme.blur.heavy}
          tint={theme.isDark ? "dark" : "light"}
          style={[styles.fill, { borderTopColor: theme.colors.border }]}
        >
          {content}
        </BlurView>
      ) : (
        <View
          style={[
            styles.fill,
            {
              backgroundColor: theme.colors.tabBar,
              borderTopColor: theme.colors.border,
            },
          ]}
        >
          {content}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { borderTopWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: "row", alignItems: "center" },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
});
