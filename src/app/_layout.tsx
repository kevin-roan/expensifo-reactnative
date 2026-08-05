import { useCallback, useEffect, useState } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";

import { getDatabase } from "@/db/client";
import { runAutomaticBackupIfDue } from "@/db/repositories/backup";
import { usePreferencesStore } from "@/store/preferences";
import { useSessionStore } from "@/store/session";
import { ThemeProvider, useTheme } from "@/theme";

SplashScreen.preventAutoHideAsync();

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
      />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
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
