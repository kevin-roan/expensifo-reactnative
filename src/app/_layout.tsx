import { useCallback, useEffect, useState } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { getDatabase } from "@/db/client";
import { runAutomaticBackupIfDue } from "@/db/repositories/backup";
import { usePreference, usePreferencesStore } from "@/store/preferences";
import { useSessionStore } from "@/store/session";
import { ThemeProvider, useTheme } from "@/theme";

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const theme = useTheme();
  /**
   * The first-run gate. `hydrate()` runs inside the bootstrap below, so this
   * preference is already resolved on the very first render of the navigator —
   * the tabs are never mounted and then redirected away from, and the splash is
   * still up while it is decided. Completing onboarding flips the guard, which
   * drops the flow from the navigator and lands the user on the tabs.
   *
   * The gate only ever opens. Customization's "restore all the default
   * configurations" DELETEs every preference row, `onboardingCompleted`
   * included, so an unlatched guard would tear the tabs out from under a
   * settled user and drop them back into the first-run flow mid-session. The
   * latch is per process: it cannot repair the erased row, only refuse to act
   * on it. The durable fix belongs in `resetAllPreferences`, which should
   * preserve the first-run and active-profile keys.
   */
  const stored = usePreference("onboardingCompleted");
  const [onboarded, setOnboarded] = useState(stored);
  if (stored && !onboarded) setOnboarded(true);

  return (
    <>
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        {/* Declared first, so it is the screen an ungated launch falls back to. */}
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  // Inter for the interface, JetBrains Mono for money. Both are vendored under
  // `assets/fonts` — see src/theme/typography.ts.
  const [fontsLoaded] = useFonts({
    "Inter-Regular": require("../../assets/fonts/Inter-Regular.ttf"),
    "Inter-Medium": require("../../assets/fonts/Inter-Medium.ttf"),
    "Inter-SemiBold": require("../../assets/fonts/Inter-SemiBold.ttf"),
    "Inter-Bold": require("../../assets/fonts/Inter-Bold.ttf"),
    "JetBrainsMono-Light": require("../../assets/fonts/JetBrainsMono-Light.ttf"),
    "JetBrainsMono-Regular": require("../../assets/fonts/JetBrainsMono-Regular.ttf"),
    "JetBrainsMono-Medium": require("../../assets/fonts/JetBrainsMono-Medium.ttf"),
  });

  const [dataReady, setDataReady] = useState(false);

  /**
   * Opening the database runs migrations and first-run seeding, so preferences
   * and the active profile can only be read once it resolves.
   */
  const bootstrap = useCallback(async () => {
    await getDatabase();
    await usePreferencesStore.getState().hydrate();
    await useSessionStore.getState().initialise();
    // Deliberately not awaited: an automatic backup must never delay first paint,
    // and the call swallows its own failures.
    void runAutomaticBackupIfDue();
  }, []);

  useEffect(() => {
    let cancelled = false;
    bootstrap()
      .catch(() => {
        // A failed bootstrap still releases the splash: the app renders its
        // empty states rather than hanging on a blank screen.
      })
      .finally(() => {
        if (!cancelled) setDataReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [bootstrap]);

  const ready = fontsLoaded && dataReady;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
