import { useCallback, useEffect, useState } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { getDatabase } from "@/db/client";
import { runAutomaticBackupIfDue } from "@/db/repositories/backup";
import { usePreferencesStore } from "@/store/preferences";
import { FONT_ASSETS, ThemeProvider, useTheme } from "@/theme";

SplashScreen.preventAutoHideAsync();

/**
 * One flat stack for the whole app. Every pushed screen — a settings page, the
 * record editor, statistics — is a direct child of this navigator, never of a
 * nested per-group stack: a nested stack's first screen has no back stack of
 * its own, so the native iOS header could not show its chevron there and the
 * pop gesture had nothing to pop. Screens declare their own header through
 * `ScreenHeader`, which fills in the native bar's options on iOS and draws the
 * row itself on Android, so the stack defaults to no header at all.
 */
function RootNavigator() {
  const theme = useTheme();

  return (
    <>
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  // Every vendored face, in one map — the font catalogue in `src/theme/fonts.ts`
  // owns which families exist, so adding one never touches this file. A face
  // that fails to load is reported rather than thrown: the app still renders,
  // in the system face, instead of holding the splash forever.
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);

  const [dataReady, setDataReady] = useState(false);

  /**
   * Opening the database runs migrations and first-run seeding, so preferences
   * can only be read once it resolves.
   */
  const bootstrap = useCallback(async () => {
    await getDatabase();
    await usePreferencesStore.getState().hydrate();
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

  const ready = (fontsLoaded || fontError !== null) && dataReady;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Every screen that holds a text field gets the keyboard's real height
          and its animation, so a field can lift out from under it instead of
          being covered — see `KeyboardAwareScrollView` in the record editor. */}
      <KeyboardProvider>
        <SafeAreaProvider>
          <ThemeProvider>
            <RootNavigator />
          </ThemeProvider>
        </SafeAreaProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
