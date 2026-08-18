import { Platform, StyleSheet, View } from "react-native";
import { NativeTabs } from "expo-router/unstable-native-tabs";

import { FloatingAddButton } from "@/components/ui";
import { pressTabFab, useTabFabAction } from "@/store/tabFab";
import { useTheme } from "@/theme";

/**
 * The one floating add button, drawn beside the navigator rather than inside a
 * screen, so that switching tabs re-points it instead of tearing it down and
 * fading it back in under the incoming screen. Which tab it acts for, and
 * whether it shows at all, comes from the screens themselves: Settings never
 * claims it, and a tab in a mode without an add action — archived, reorder,
 * select — publishes itself as hidden and the button scales away in place.
 */
function TabFab() {
  const theme = useTheme();
  const action = useTabFabAction();

  return (
    <FloatingAddButton
      visible={action?.visible ?? false}
      // Resolved from the store when it is pressed, never from this render's
      // closure: the button outlives every screen that publishes to it.
      onPress={pressTabFab}
      offsetBottom={theme.layout.tabBarHeight}
    />
  );
}

/**
 * The three tabs, on each platform's own tab bar.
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
    <View style={styles.root}>
      <NativeTabs
        // iOS keeps the system material, so it is given no fill to paint over.
        backgroundColor={android ? theme.colors.tabBar : undefined}
        // Selection is the accent, which under a monochrome skin is the text
        // colour — so the bar is unchanged there, and picks up the hue as soon
        // as a colour skin is chosen, like every other selected control.
        iconColor={{ default: theme.colors.iconMuted, selected: theme.colors.accent }}
        tintColor={theme.colors.accent}
        labelStyle={{
          default: {
            color: theme.colors.textTertiary,
            fontFamily: theme.fontFamily.regular,
          },
          selected: { color: theme.colors.accent, fontFamily: theme.fontFamily.medium },
        }}
      >
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "house", selected: "house.fill" }}
            md="home"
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

      <TabFab />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
