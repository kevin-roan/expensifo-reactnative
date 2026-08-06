import { Platform } from "react-native";
import { NativeTabs } from "expo-router/unstable-native-tabs";

import { useTheme } from "@/theme";

/**
 * The four tabs, on each platform's own tab bar.
 *
 * iOS gets UIKit's bar untouched — its material, its minimize-on-scroll and its
 * selection animation belong to the platform, and a drawn imitation of them
 * always reads as an imitation. Android gets the same native bar, dressed as
 * the rest of the app is: a flat opaque `tabBar` fill, no blur and no gradient,
 * so it stays cheap to render and matches every other Android surface.
 */
export default function TabsLayout() {
  const theme = useTheme();

  const android = Platform.OS === "android";

  return (
    <NativeTabs
      // iOS keeps the system material, so it is given no fill to paint over.
      backgroundColor={android ? theme.colors.tabBar : undefined}
      iconColor={{ default: theme.colors.iconMuted, selected: theme.colors.text }}
      tintColor={theme.colors.text}
      labelStyle={{
        default: { color: theme.colors.textTertiary, fontFamily: theme.fontFamily.regular },
        selected: { color: theme.colors.text, fontFamily: theme.fontFamily.medium },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="wallets">
        <NativeTabs.Trigger.Label>Wallets</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "wallet.bifold", selected: "wallet.bifold.fill" }}
          md="wallet"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="categories">
        <NativeTabs.Trigger.Label>Categories</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "square.grid.2x2", selected: "square.grid.2x2.fill" }}
          md="grid_view"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "gearshape", selected: "gearshape.fill" }}
          md="settings"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
