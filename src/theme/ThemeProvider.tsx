import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { darkColors, gradients, lightColors, palette, type ColorTokens } from "./colors";
import { typography, fontFamily } from "./typography";
import {
  blur,
  durations,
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
  gradients: Record<keyof (typeof gradients)["light"], readonly string[]>;
  palette: typeof palette;
  typography: typeof typography;
  fontFamily: typeof fontFamily;
  spacing: typeof spacing;
  radius: typeof radius;
  layout: typeof layout;
  iconSize: typeof iconSize;
  elevation: typeof elevation;
  durations: typeof durations;
  opacity: typeof opacity;
  blur: typeof blur;
};

type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const buildTheme = (scheme: Scheme): Theme => ({
  scheme,
  isDark: scheme === "dark",
  colors: scheme === "dark" ? darkColors : lightColors,
  gradients: gradients[scheme],
  palette,
  typography,
  fontFamily,
  spacing,
  radius,
  layout,
  iconSize,
  elevation,
  durations,
  opacity,
  blur,
});

const ThemeContext = createContext<ThemeContextValue>({
  theme: buildTheme("light"),
  mode: "system",
  setMode: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>("system");

  const value = useMemo<ThemeContextValue>(() => {
    const resolved: Scheme = systemScheme === "dark" ? "dark" : "light";
    const scheme: Scheme = mode === "system" ? resolved : mode;
    return { theme: buildTheme(scheme), mode, setMode };
  }, [mode, systemScheme]);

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
