import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { usePreference, usePreferencesStore } from "@/store/preferences";

import {
  buildMotion,
  durations,
  motion,
  MOTION_LEVELS,
  type MotionLevel,
} from "./animations";
import { buildColors, palette, type ColorTokens } from "./colors";
import {
  buildTypography,
  INTERFACE_FONTS,
  interfaceFontSet,
  monoFamily,
  type InterfaceFont,
  type InterfaceFontSet,
} from "./typography";
import {
  blur,
  borderCurve,
  elevation,
  iconSize,
  layout,
  opacity,
  radius,
  spacing,
} from "./tokens";

export type ThemeMode = "light" | "dark" | "system";
export type Scheme = "light" | "dark";

export type Theme = {
  scheme: Scheme;
  isDark: boolean;
  colors: ColorTokens;
  palette: typeof palette;
  typography: ReturnType<typeof buildTypography>;
  fontFamily: InterfaceFontSet;
  monoFamily: typeof monoFamily;
  spacing: typeof spacing;
  radius: typeof radius;
  /** Continuous corners on iOS, ignored on Android. Never applied to a pill. */
  borderCurve: typeof borderCurve;
  layout: typeof layout;
  iconSize: typeof iconSize;
  elevation: typeof elevation;
  durations: typeof durations;
  motion: typeof motion;
  opacity: typeof opacity;
  blur: typeof blur;
};

type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const buildTheme = (
  scheme: Scheme,
  skinIndex: number,
  font: InterfaceFont,
  motionLevel: MotionLevel,
): Theme => {
  const motionTokens = buildMotion(motionLevel);
  return {
    scheme,
    isDark: scheme === "dark",
    colors: buildColors(scheme, skinIndex),
    palette,
    typography: buildTypography(font),
    fontFamily: interfaceFontSet(font),
    monoFamily,
    spacing,
    radius,
    borderCurve,
    layout,
    iconSize,
    elevation,
    durations: motionTokens.durations,
    motion: motionTokens.motion,
    opacity,
    blur,
  };
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: buildTheme("light", 0, "inter", "full"),
  mode: "system",
  setMode: () => {},
});

/** Persisted `themeMode` indices, in the order the preference catalogue lists. */
const THEME_MODES: readonly ThemeMode[] = ["system", "light", "dark"];

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const storedMode = usePreference("themeMode");
  const storedSkin = usePreference("themeColor");
  const storedFont = usePreference("appFont");
  const storedMotion = usePreference("animationLevel");
  const setPreference = usePreferencesStore((state) => state.set);

  const mode = THEME_MODES[storedMode] ?? "system";
  const setMode = useCallback(
    (next: ThemeMode) => {
      const index = THEME_MODES.indexOf(next);
      void setPreference("themeMode", index < 0 ? 0 : index);
    },
    [setPreference],
  );

  const value = useMemo<ThemeContextValue>(() => {
    const resolved: Scheme = systemScheme === "dark" ? "dark" : "light";
    const scheme: Scheme = mode === "system" ? resolved : mode;
    const font = INTERFACE_FONTS[storedFont] ?? "inter";
    const motionLevel = MOTION_LEVELS[storedMotion] ?? "full";
    return { theme: buildTheme(scheme, storedSkin, font, motionLevel), mode, setMode };
  }, [mode, setMode, systemScheme, storedSkin, storedFont, storedMotion]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): Theme => useContext(ThemeContext).theme;
export const useThemeMode = () => {
  const { mode, setMode } = useContext(ThemeContext);
  return { mode, setMode };
};

/**
 * Style factory hook — keeps StyleSheet objects theme-aware without
 * recreating them on every render.
 */
export function useThemedStyles<T>(factory: (theme: Theme) => T): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme, factory]);
}
