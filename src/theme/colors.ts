/**
 * The palette.
 *
 * The product is monochrome by default — black, white and grey, where meaning is
 * carried by weight, elevation and direction icons rather than by hue. That is
 * the design, and it is what a fresh install gets.
 *
 * It is not, however, the only thing the product can be: the reference app's
 * "Colors" setting picks a theme colour, and some people want one. So the
 * `themeColor` preference selects a **skin** — either a monochrome tone (a
 * different placement on the grey ramp) or a colour, derived from one seed hue.
 * A colour skin only ever *tints*: the tonal steps, the type hierarchy and the
 * spacing that carry the design are identical in every skin, so a screen written
 * against the tokens is correct in all of them and no screen ever branches on
 * which skin is in force.
 */

import { contrast, hsl, mix, readableOn } from "./tint";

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
  /**
   * Money direction. Monochrome under a mono skin — always paired with an arrow
   * icon, never colour alone — and a semantic green/red pair under a colour one.
   */
  positive: string;
  negative: string;
  overlay: string;
  skeleton: string;
  tabBar: string;
  accent: string;
  onAccent: string;
  /** Quiet accent wash: a fill that reads as accent without carrying a label. */
  accentSoft: string;
  /**
   * The two ends of a chart's category ramp. A slice or a segment steps between
   * them, so one skin governs every series without a chart choosing a colour.
   */
  seriesFrom: string;
  seriesTo: string;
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
  accentSoft: palette.grey300,
  seriesFrom: palette.ink900,
  seriesTo: palette.grey300,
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
  accentSoft: palette.grey700,
  seriesFrom: palette.white,
  seriesTo: palette.grey700,
};

/* -------------------------------------------------------------------------- */
/* Monochrome tones                                                            */
/* -------------------------------------------------------------------------- */

const softLightOverrides: Partial<ColorTokens> = {
  background: palette.grey50,
  surface: palette.grey100,
  surfaceAlt: palette.grey200,
  surfaceSunken: palette.grey300,
  text: palette.ink800,
  icon: palette.ink800,
  positive: palette.ink800,
  accent: palette.ink700,
  accentSoft: palette.grey400,
  seriesFrom: palette.ink700,
  tabBar: palette.grey50,
};

const softDarkOverrides: Partial<ColorTokens> = {
  background: palette.ink900,
  backgroundElevated: palette.ink700,
  surface: palette.ink600,
  surfaceAlt: palette.ink500,
  surfaceSunken: palette.ink800,
  text: palette.grey100,
  icon: palette.grey100,
  positive: palette.grey100,
  accent: palette.grey100,
  accentSoft: palette.grey600,
  seriesFrom: palette.grey100,
  tabBar: palette.ink800,
};

const highContrastLightOverrides: Partial<ColorTokens> = {
  border: palette.grey300,
  borderStrong: palette.grey400,
  text: palette.black,
  textSecondary: palette.grey700,
  textTertiary: palette.grey600,
  textDisabled: palette.grey500,
  icon: palette.black,
  iconMuted: palette.grey600,
  negative: palette.ink500,
  accent: palette.black,
  seriesFrom: palette.black,
  seriesTo: palette.grey400,
};

const highContrastDarkOverrides: Partial<ColorTokens> = {
  border: palette.ink500,
  borderStrong: palette.grey700,
  textSecondary: palette.grey300,
  textTertiary: palette.grey400,
  textDisabled: palette.grey600,
  iconMuted: palette.grey400,
  negative: palette.grey300,
  seriesTo: palette.grey600,
};

/* -------------------------------------------------------------------------- */
/* Colour skins                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Income and expense under a colour skin. One pair for every hue: the accent is
 * the user's choice, but "money went out" is not, and a red that shifted with
 * the theme would stop meaning anything. The arrow glyph stays either way —
 * colour is added to the signal, never substituted for it.
 */
const semanticLight = { positive: hsl(154, 62, 30), negative: hsl(2, 66, 44) };
const semanticDark = { positive: hsl(152, 52, 60), negative: hsl(4, 76, 66) };

type ColorSeed = { hue: number; saturation: number };

/**
 * The accent, walked to a lightness that actually stands out from the scheme it
 * sits on. A fixed lightness cannot serve every hue: yellow and cyan are far
 * brighter than violet at the same number, and a 42% amber button on a near-white
 * background is a shape you have to hunt for. So the seed sets the hue and the
 * saturation, and the lightness is whatever first clears 3.4:1 against the
 * scheme's extreme — the ratio a non-text control needs, with the margin the
 * tinted (not pure white, not pure black) background costs.
 */
function seekAccent(
  { hue, saturation }: ColorSeed,
  scheme: "light" | "dark",
): string {
  const against = scheme === "dark" ? palette.black : palette.white;
  const step = scheme === "dark" ? 3 : -3;
  let lightness = scheme === "dark" ? 64 : 48;
  let accent = hsl(hue, saturation, lightness);
  // Bounded walk: every hue clears the ratio well before the ramp runs out.
  for (let attempt = 0; attempt < 12; attempt += 1) {
    if (contrast(accent, against) >= 3.4) break;
    lightness += step;
    accent = hsl(hue, saturation, lightness);
  }
  return accent;
}

/**
 * A colour skin, from one seed.
 *
 * Every surface is the accent mixed a long way into the monochrome token it
 * replaces — 3–8% of hue, no more. The result is a background that is
 * unmistakably warm or cool without ever competing with the type sitting on it,
 * which is the whole reason the base design is monochrome. The accent itself is
 * the only saturated colour on a screen, so it still means "this is the action".
 */
function colorLight(seed: ColorSeed): Partial<ColorTokens> {
  const accent = seekAccent(seed, "light");
  const { white, ink900, grey600, grey500, grey400 } = palette;
  return {
    background: mix(accent, white, 0.965),
    backgroundElevated: mix(accent, white, 0.985),
    surface: mix(accent, white, 0.925),
    surfaceAlt: mix(accent, white, 0.87),
    surfaceSunken: mix(accent, white, 0.79),
    inverseSurface: mix(accent, ink900, 0.86),
    inverseText: mix(accent, white, 0.94),
    border: mix(accent, white, 0.85),
    borderStrong: mix(accent, white, 0.72),
    text: mix(accent, ink900, 0.9),
    textSecondary: mix(accent, grey600, 0.86),
    textTertiary: mix(accent, grey500, 0.88),
    textDisabled: mix(accent, grey400, 0.9),
    icon: mix(accent, ink900, 0.9),
    iconMuted: mix(accent, grey500, 0.88),
    skeleton: mix(accent, white, 0.9),
    tabBar: mix(accent, white, 0.985),
    accent,
    onAccent: readableOn(accent, white, ink900),
    accentSoft: mix(accent, white, 0.62),
    seriesFrom: accent,
    seriesTo: mix(accent, white, 0.7),
  };
}

function colorDark({ hue, saturation }: ColorSeed): Partial<ColorTokens> {
  const accent = seekAccent({ hue, saturation: Math.min(saturation, 78) }, "dark");
  const { white, black, ink900, ink800, ink700, ink600, ink500, grey400, grey600, grey700 } =
    palette;
  return {
    background: mix(accent, black, 0.94),
    backgroundElevated: mix(accent, ink800, 0.9),
    surface: mix(accent, ink700, 0.88),
    surfaceAlt: mix(accent, ink600, 0.86),
    surfaceSunken: mix(accent, ink900, 0.92),
    inverseSurface: mix(accent, white, 0.88),
    inverseText: mix(accent, ink900, 0.9),
    border: mix(accent, ink600, 0.85),
    borderStrong: mix(accent, ink500, 0.8),
    text: mix(accent, white, 0.9),
    textSecondary: mix(accent, grey400, 0.85),
    textTertiary: mix(accent, grey600, 0.86),
    textDisabled: mix(accent, grey700, 0.88),
    icon: mix(accent, white, 0.9),
    iconMuted: mix(accent, grey600, 0.8),
    skeleton: mix(accent, ink600, 0.88),
    tabBar: mix(accent, ink900, 0.92),
    accent,
    onAccent: readableOn(accent, white, ink900),
    accentSoft: mix(accent, ink600, 0.55),
    seriesFrom: accent,
    seriesTo: mix(accent, ink900, 0.62),
  };
}

/* -------------------------------------------------------------------------- */
/* The skin catalogue                                                          */
/* -------------------------------------------------------------------------- */

export type ThemeSkinId =
  | "mono"
  | "monoSoft"
  | "monoContrast"
  | "amber"
  | "blue"
  | "teal"
  | "green"
  | "violet"
  | "rose";

type SkinDefinition = {
  id: ThemeSkinId;
  label: string;
  /** A colour skin carries a seed; the monochrome tones carry overrides. */
  seed?: ColorSeed;
  light?: Partial<ColorTokens>;
  dark?: Partial<ColorTokens>;
};

/**
 * Ordered exactly as the persisted `themeColor` index: position IS the stored
 * value, so a skin is only ever appended. The three monochrome tones come first
 * — the product's own look stays the default and the first thing offered.
 */
export const THEME_SKINS: readonly SkinDefinition[] = [
  { id: "mono", label: "Monochrome" },
  { id: "monoSoft", label: "Monochrome soft", light: softLightOverrides, dark: softDarkOverrides },
  {
    id: "monoContrast",
    label: "Monochrome high contrast",
    light: highContrastLightOverrides,
    dark: highContrastDarkOverrides,
  },
  { id: "amber", label: "Amber", seed: { hue: 40, saturation: 92 } },
  { id: "blue", label: "Blue", seed: { hue: 218, saturation: 78 } },
  { id: "teal", label: "Teal", seed: { hue: 184, saturation: 70 } },
  { id: "green", label: "Green", seed: { hue: 146, saturation: 58 } },
  { id: "violet", label: "Violet", seed: { hue: 266, saturation: 60 } },
  { id: "rose", label: "Rose", seed: { hue: 344, saturation: 68 } },
];

/** The skin at a stored index, falling back to monochrome. */
const skinAt = (index: number): SkinDefinition => THEME_SKINS[index] ?? THEME_SKINS[0];

/** The token set for a scheme under a stored skin index. */
export function buildColors(scheme: "light" | "dark", skinIndex: number): ColorTokens {
  const base = scheme === "dark" ? darkColors : lightColors;
  const skin = skinAt(skinIndex);
  if (skin.seed) {
    const semantic = scheme === "dark" ? semanticDark : semanticLight;
    const tinted = scheme === "dark" ? colorDark(skin.seed) : colorLight(skin.seed);
    return { ...base, ...tinted, ...semantic };
  }
  const overrides = (scheme === "dark" ? skin.dark : skin.light) ?? {};
  return { ...base, ...overrides };
}

/**
 * The dot a picker shows beside a skin's name. A colour skin shows its accent;
 * a monochrome tone shows the tone its accent resolves to, so the row still
 * previews what choosing it does.
 */
export function skinSwatch(index: number, scheme: "light" | "dark"): string {
  return buildColors(scheme, index).accent;
}
