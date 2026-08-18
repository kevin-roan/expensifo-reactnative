import type { TextStyle } from "react-native";

import {
  monoFontSet,
  uiFontSet,
  UI_FONT_DEFAULT,
  AMOUNT_FONT_DEFAULT,
  type MonoFontSet,
  type UiFontSet,
} from "./fonts";

/**
 * The type scale, in whichever families are in force.
 *
 * Which family renders is a preference — see `fonts.ts` for the catalogue —
 * but the sizes, weights and tracking below never change with it: the scale is
 * the design, the family is a skin over it. Interface variants take the UI set,
 * money variants the monospaced one, and the two are never mixed.
 */

/**
 * Digits must not reflow as an amount animates or a list scrolls. Every money face
 * in the catalogue is monospaced with tabular figures; this opts into them explicitly.
 */
const tabular: TextStyle = { fontVariant: ["tabular-nums"] };

export type TypographyVariant =
  | "display"
  | "amountHero"
  | "amountHeroSymbol"
  | "h1"
  | "h2"
  | "h3"
  | "title"
  | "body"
  | "bodyMedium"
  | "bodyStrong"
  | "label"
  | "labelStrong"
  | "caption"
  | "overline"
  | "amount"
  | "amountLarge"
  | "amountSmall"
  | "button";

/**
 * Optical tracking: a screen sans is drawn loose for small sizes and needs negative
 * tracking as it grows. The curve below is roughly −0.011em at display scale
 * easing to 0 at body, then positive again for the 11pt overline.
 */
export function buildTypography(
  ui: UiFontSet,
  mono: MonoFontSet,
): Record<TypographyVariant, TextStyle> {
  return {
    display: {
      fontFamily: ui.bold,
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -0.9,
    },
    amountHero: {
      fontFamily: mono.light,
      fontSize: 42,
      lineHeight: 50,
      letterSpacing: -1.6,
      ...tabular,
    },
    /**
     * The sign that leads the hero figure. Same face, one step down and a shade
     * lighter in colour: it is part of the amount, so anything smaller reads as
     * a footnote pinned to a 42pt number.
     */
    amountHeroSymbol: {
      fontFamily: mono.light,
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -1.2,
      ...tabular,
    },
    h1: {
      fontFamily: ui.bold,
      fontSize: 26,
      lineHeight: 32,
      letterSpacing: -0.7,
    },
    h2: {
      fontFamily: ui.semibold,
      fontSize: 21,
      lineHeight: 28,
      letterSpacing: -0.5,
    },
    h3: {
      fontFamily: ui.semibold,
      fontSize: 17,
      lineHeight: 24,
      letterSpacing: -0.35,
    },
    title: {
      fontFamily: ui.semibold,
      fontSize: 15,
      lineHeight: 22,
      letterSpacing: -0.24,
    },
    body: {
      fontFamily: ui.regular,
      fontSize: 15,
      lineHeight: 22,
      letterSpacing: -0.15,
    },
    bodyMedium: {
      fontFamily: ui.medium,
      fontSize: 15,
      lineHeight: 22,
      letterSpacing: -0.15,
    },
    bodyStrong: {
      fontFamily: ui.semibold,
      fontSize: 15,
      lineHeight: 22,
      letterSpacing: -0.15,
    },
    label: {
      fontFamily: ui.medium,
      fontSize: 13,
      lineHeight: 18,
      letterSpacing: -0.08,
    },
    labelStrong: {
      fontFamily: ui.semibold,
      fontSize: 13,
      lineHeight: 18,
      letterSpacing: -0.08,
    },
    caption: {
      fontFamily: ui.regular,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0,
    },
    overline: {
      fontFamily: ui.semibold,
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 0.9,
      textTransform: "uppercase",
    },
    /**
     * A card-level total: the balance a section is about, without taking the
     * hero scale. Sits at `h1` presence so a card can lead with money and still
     * be outranked by the screen's own hero figure.
     */
    amountLarge: {
      fontFamily: mono.regular,
      fontSize: 26,
      lineHeight: 34,
      letterSpacing: -1,
      ...tabular,
    },
    amount: {
      fontFamily: mono.medium,
      fontSize: 15,
      lineHeight: 22,
      letterSpacing: -0.4,
      ...tabular,
    },
    amountSmall: {
      fontFamily: mono.regular,
      fontSize: 12,
      lineHeight: 18,
      letterSpacing: -0.3,
      ...tabular,
    },
    button: {
      fontFamily: ui.semibold,
      fontSize: 15,
      lineHeight: 20,
      letterSpacing: -0.2,
    },
  };
}

/**
 * The default set — Inter over JetBrains Mono. Only for the handful of callers
 * that cannot reach the provider; anything rendered goes through the theme.
 */
export const typography: Record<TypographyVariant, TextStyle> = buildTypography(
  uiFontSet(UI_FONT_DEFAULT),
  monoFontSet(AMOUNT_FONT_DEFAULT),
);
