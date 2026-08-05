/**
 * Monochrome palette. No hues — the whole product is black, white and grey.
 * Meaning is carried by weight, elevation and direction icons, never by colour.
 */

export const palette = {
  black: "#000000",
  ink900: "#0A0A0A",
  ink800: "#141414",
  ink700: "#1C1C1C",
  ink600: "#242424",
  ink500: "#333333",
  grey700: "#4D4D4D",
  grey600: "#6B6B6B",
  grey500: "#8A8A8A",
  grey400: "#A8A8A8",
  grey300: "#C7C7C7",
  grey200: "#E0E0E0",
  grey100: "#EDEDED",
  grey50: "#F5F5F5",
  white: "#FFFFFF",
} as const;

export type ColorTokens = {
  background: string;
  backgroundElevated: string;
  surface: string;
  surfaceAlt: string;
  surfaceSunken: string;
  /** Panel that always contrasts the background (hero / dark headers). */
  inverseSurface: string;
  /** Translucent fill for tiles sitting *on* an inverse panel. */
  inverseSurfaceAlt: string;
  inverseText: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  textDisabled: string;
  icon: string;
  iconMuted: string;
  /** Money direction — monochrome, always paired with an arrow icon. */
  positive: string;
  negative: string;
  overlay: string;
  skeleton: string;
  tabBar: string;
  accent: string;
  onAccent: string;
};

export const lightColors: ColorTokens = {
  background: palette.white,
  backgroundElevated: palette.white,
  surface: palette.grey50,
  surfaceAlt: palette.grey100,
  surfaceSunken: palette.grey200,
  inverseSurface: palette.ink900,
  inverseSurfaceAlt: "rgba(255,255,255,0.06)",
  inverseText: palette.white,
  border: palette.grey200,
  borderStrong: palette.grey300,
  text: palette.ink900,
  textSecondary: palette.grey600,
  textTertiary: palette.grey500,
  textDisabled: palette.grey400,
  icon: palette.ink900,
  iconMuted: palette.grey500,
  positive: palette.ink900,
  negative: palette.grey600,
  overlay: "rgba(0,0,0,0.45)",
  skeleton: palette.grey100,
  tabBar: palette.white,
  accent: palette.ink900,
  onAccent: palette.white,
};

export const darkColors: ColorTokens = {
  background: palette.black,
  backgroundElevated: palette.ink800,
  surface: palette.ink700,
  surfaceAlt: palette.ink600,
  surfaceSunken: palette.ink900,
  inverseSurface: palette.white,
  inverseSurfaceAlt: "rgba(0,0,0,0.06)",
  inverseText: palette.ink900,
  border: palette.ink600,
  borderStrong: palette.ink500,
  text: palette.white,
  textSecondary: palette.grey400,
  textTertiary: palette.grey600,
  textDisabled: palette.grey700,
  icon: palette.white,
  iconMuted: palette.grey500,
  positive: palette.white,
  negative: palette.grey400,
  overlay: "rgba(0,0,0,0.6)",
  skeleton: palette.ink600,
  tabBar: palette.ink900,
  accent: palette.white,
  onAccent: palette.ink900,
};

/** Monochrome gradients, used for hero panels and cards. */
export const gradients = {
  light: {
    hero: [palette.white, palette.grey100, palette.grey200] as const,
    card: [palette.grey50, palette.grey100] as const,
    fade: ["rgba(255,255,255,0)", palette.white] as const,
    sheen: ["rgba(255,255,255,0.9)", "rgba(255,255,255,0.2)"] as const,
  },
  dark: {
    hero: [palette.ink700, palette.ink900, palette.black] as const,
    card: [palette.ink700, palette.ink800] as const,
    fade: ["rgba(0,0,0,0)", palette.black] as const,
    sheen: ["rgba(255,255,255,0.10)", "rgba(255,255,255,0.02)"] as const,
  },
} as const;
