import type { TextStyle } from "react-native";

/**
 * Inter for the interface, JetBrains Mono for money.
 *
 * Both are vendored as OFL-licensed `.ttf` files under `assets/fonts` and loaded
 * in the root layout — no font package, no network fetch. Inter carries a much
 * tighter, more neutral texture than a geometric sans at UI sizes; the mono face
 * exists so digits sit in a true column when amounts stack in a list.
 */
export const fontFamily = {
  regular: "Inter-Regular",
  medium: "Inter-Medium",
  semibold: "Inter-SemiBold",
  bold: "Inter-Bold",
} as const;

/** Tabular money face. Light only appears at hero scale, where it reads elegant. */
export const monoFamily = {
  light: "JetBrainsMono-Light",
  regular: "JetBrainsMono-Regular",
  medium: "JetBrainsMono-Medium",
} as const;

/**
 * The interface font is a preference. Only the two vendored families exist, so
 * the choice is Inter or JetBrains Mono; money variants stay mono either way.
 */
export type InterfaceFont = "inter" | "mono";

/** Persisted `appFont` indices, in the order the preference catalogue lists. */
export const INTERFACE_FONTS: readonly InterfaceFont[] = ["inter", "mono"];

export type InterfaceFontSet = {
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
};

/** Mono ships no semibold/bold weight; medium is its heaviest and stands in. */
const monoInterfaceSet: InterfaceFontSet = {
  regular: monoFamily.regular,
  medium: monoFamily.medium,
  semibold: monoFamily.medium,
  bold: monoFamily.medium,
};

/** The interface family set for a stored font choice. */
export function interfaceFontSet(font: InterfaceFont): InterfaceFontSet {
  return font === "mono" ? monoInterfaceSet : fontFamily;
}

/**
 * Digits must not reflow as an amount animates or a list scrolls. Inter and
 * JetBrains Mono both ship tabular figures; this opts into them explicitly.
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
 * Optical tracking: Inter is drawn loose for small sizes and needs negative
 * tracking as it grows. The curve below is roughly −0.011em at display scale
 * easing to 0 at body, then positive again for the 11pt overline.
 */
export function buildTypography(
  font: InterfaceFont,
): Record<TypographyVariant, TextStyle> {
  const ui = interfaceFontSet(font);
  return {
    display: {
      fontFamily: ui.bold,
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -0.9,
    },
    amountHero: {
      fontFamily: monoFamily.light,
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
      fontFamily: monoFamily.light,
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
      fontFamily: monoFamily.regular,
      fontSize: 26,
      lineHeight: 34,
      letterSpacing: -1,
      ...tabular,
    },
    amount: {
      fontFamily: monoFamily.medium,
      fontSize: 15,
      lineHeight: 22,
      letterSpacing: -0.4,
      ...tabular,
    },
    amountSmall: {
      fontFamily: monoFamily.regular,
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

/** The default (Inter) set — static consumers that cannot follow the preference. */
export const typography: Record<TypographyVariant, TextStyle> =
  buildTypography("inter");
