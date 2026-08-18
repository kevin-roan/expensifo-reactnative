/**
 * The font catalogue.
 *
 * Every face the app can render is vendored under `assets/fonts` as a static,
 * per-weight file — no font package, no network fetch, and no variable font:
 * Android renders a `[wght]` axis unreliably, so only single-weight files ship.
 *
 * A family declares the four (interface) or three (money) weights the type
 * scale asks for. Where a family does not draw one of them, it points that role
 * at the nearest weight it does draw — the substitution lives here, once, so no
 * variant in `typography.ts` has to know which family is in force.
 */

/** The weights the interface scale uses. */
export type UiWeight = "regular" | "medium" | "semibold" | "bold";
/** The weights the money scale uses — light only appears at hero size. */
export type MonoWeight = "light" | "regular" | "medium";

export type UiFontSet = Record<UiWeight, string>;
export type MonoFontSet = Record<MonoWeight, string>;

/**
 * Face name → bundled asset. The name is what a style sets as `fontFamily`;
 * the root layout registers this whole map with `useFonts`, so a family added
 * below is loaded without touching the layout. A face listed twice in a family
 * (a substituted weight) is still only one entry here, and loads once.
 */
export const FONT_ASSETS: Record<string, number> = {
  "Inter-Regular": require("../../assets/fonts/Inter-Regular.ttf"),
  "Inter-Medium": require("../../assets/fonts/Inter-Medium.ttf"),
  "Inter-SemiBold": require("../../assets/fonts/Inter-SemiBold.ttf"),
  "Inter-Bold": require("../../assets/fonts/Inter-Bold.ttf"),
  "IBMPlexSans-Regular": require("../../assets/fonts/IBMPlexSans-Regular.ttf"),
  "IBMPlexSans-Medium": require("../../assets/fonts/IBMPlexSans-Medium.ttf"),
  "IBMPlexSans-SemiBold": require("../../assets/fonts/IBMPlexSans-SemiBold.ttf"),
  "IBMPlexSans-Bold": require("../../assets/fonts/IBMPlexSans-Bold.ttf"),
  "Roboto-Regular": require("../../assets/fonts/Roboto-Regular.ttf"),
  "Roboto-Medium": require("../../assets/fonts/Roboto-Medium.ttf"),
  "Roboto-Bold": require("../../assets/fonts/Roboto-Bold.ttf"),
  "SpaceGrotesk-Regular": require("../../assets/fonts/SpaceGrotesk-Regular.otf"),
  "SpaceGrotesk-Medium": require("../../assets/fonts/SpaceGrotesk-Medium.otf"),
  "SpaceGrotesk-SemiBold": require("../../assets/fonts/SpaceGrotesk-SemiBold.otf"),
  "SpaceGrotesk-Bold": require("../../assets/fonts/SpaceGrotesk-Bold.otf"),
  "ReadexPro-Regular": require("../../assets/fonts/ReadexPro-Regular.ttf"),
  "ReadexPro-Medium": require("../../assets/fonts/ReadexPro-Medium.ttf"),
  "ReadexPro-SemiBold": require("../../assets/fonts/ReadexPro-SemiBold.ttf"),
  "ReadexPro-Bold": require("../../assets/fonts/ReadexPro-Bold.ttf"),
  "JetBrainsMono-Light": require("../../assets/fonts/JetBrainsMono-Light.ttf"),
  "JetBrainsMono-Regular": require("../../assets/fonts/JetBrainsMono-Regular.ttf"),
  "JetBrainsMono-Medium": require("../../assets/fonts/JetBrainsMono-Medium.ttf"),
  "IBMPlexMono-Light": require("../../assets/fonts/IBMPlexMono-Light.ttf"),
  "IBMPlexMono-Regular": require("../../assets/fonts/IBMPlexMono-Regular.ttf"),
  "IBMPlexMono-Medium": require("../../assets/fonts/IBMPlexMono-Medium.ttf"),
  "SourceCodePro-Light": require("../../assets/fonts/SourceCodePro-Light.otf"),
  "SourceCodePro-Regular": require("../../assets/fonts/SourceCodePro-Regular.otf"),
  "SourceCodePro-Medium": require("../../assets/fonts/SourceCodePro-Medium.otf"),
};

export type FontChoice<S> = {
  /** Stored value of the preference. Never renumbered — it is not an index. */
  id: string;
  /** Picker label. */
  label: string;
  /** The face the picker renders that label in, so a choice shows itself. */
  preview: string;
  faces: S;
};

/**
 * The interface families. Inter leads because it is the design's default;
 * JetBrains Mono stays on the list because the interface font has always been
 * allowed to be the mono face, and it draws no weight above Medium.
 */
export const UI_FONTS: readonly FontChoice<UiFontSet>[] = [
  {
    id: "inter",
    label: "Inter",
    preview: "Inter-Medium",
    faces: {
      regular: "Inter-Regular",
      medium: "Inter-Medium",
      semibold: "Inter-SemiBold",
      bold: "Inter-Bold",
    },
  },
  {
    id: "ibmPlexSans",
    label: "IBM Plex Sans",
    preview: "IBMPlexSans-Medium",
    faces: {
      regular: "IBMPlexSans-Regular",
      medium: "IBMPlexSans-Medium",
      semibold: "IBMPlexSans-SemiBold",
      bold: "IBMPlexSans-Bold",
    },
  },
  {
    // Roboto draws no SemiBold: Medium is its emphasis weight and Bold its
    // heavy one, so the semibold role takes Medium rather than jumping to 700.
    id: "roboto",
    label: "Roboto",
    preview: "Roboto-Medium",
    faces: {
      regular: "Roboto-Regular",
      medium: "Roboto-Medium",
      semibold: "Roboto-Medium",
      bold: "Roboto-Bold",
    },
  },
  {
    id: "spaceGrotesk",
    label: "Space Grotesk",
    preview: "SpaceGrotesk-Medium",
    faces: {
      regular: "SpaceGrotesk-Regular",
      medium: "SpaceGrotesk-Medium",
      semibold: "SpaceGrotesk-SemiBold",
      bold: "SpaceGrotesk-Bold",
    },
  },
  {
    id: "readexPro",
    label: "Readex Pro",
    preview: "ReadexPro-Medium",
    faces: {
      regular: "ReadexPro-Regular",
      medium: "ReadexPro-Medium",
      semibold: "ReadexPro-SemiBold",
      bold: "ReadexPro-Bold",
    },
  },
  {
    // Ships nothing above Medium; Medium stands in for both heavier roles.
    id: "jetbrainsMono",
    label: "JetBrains Mono",
    preview: "JetBrainsMono-Medium",
    faces: {
      regular: "JetBrainsMono-Regular",
      medium: "JetBrainsMono-Medium",
      semibold: "JetBrainsMono-Medium",
      bold: "JetBrainsMono-Medium",
    },
  },
];

/**
 * The money families. All three are monospaced with tabular figures, which is
 * the whole requirement: digits must sit in a true column when amounts stack.
 */
export const AMOUNT_FONTS: readonly FontChoice<MonoFontSet>[] = [
  {
    id: "jetbrainsMono",
    label: "JetBrains Mono",
    preview: "JetBrainsMono-Regular",
    faces: {
      light: "JetBrainsMono-Light",
      regular: "JetBrainsMono-Regular",
      medium: "JetBrainsMono-Medium",
    },
  },
  {
    id: "ibmPlexMono",
    label: "IBM Plex Mono",
    preview: "IBMPlexMono-Regular",
    faces: {
      light: "IBMPlexMono-Light",
      regular: "IBMPlexMono-Regular",
      medium: "IBMPlexMono-Medium",
    },
  },
  {
    id: "sourceCodePro",
    label: "Source Code Pro",
    preview: "SourceCodePro-Regular",
    faces: {
      light: "SourceCodePro-Light",
      regular: "SourceCodePro-Regular",
      medium: "SourceCodePro-Medium",
    },
  },
];

export const UI_FONT_DEFAULT = "inter";
export const AMOUNT_FONT_DEFAULT = "jetbrainsMono";

/**
 * The interface font used to be an index into a two-entry list. A stored index
 * is mapped onto the id that replaced it, so an upgrade needs no migration and
 * keeps the user's choice.
 */
const LEGACY_UI_FONTS: Record<string, string> = {
  "0": "inter",
  "1": "jetbrainsMono",
};

const findChoice = <S>(
  fonts: readonly FontChoice<S>[],
  id: string,
): FontChoice<S> => fonts.find((font) => font.id === id) ?? fonts[0];

/** A stored interface-font value, resolved onto an id the catalogue offers. */
export const resolveUiFontId = (stored: string): string =>
  findChoice(UI_FONTS, LEGACY_UI_FONTS[stored] ?? stored).id;

/** A stored money-font value, resolved onto an id the catalogue offers. */
export const resolveAmountFontId = (stored: string): string =>
  findChoice(AMOUNT_FONTS, stored).id;

/** The interface faces for a stored id — the default set for anything unknown. */
export const uiFontSet = (id: string): UiFontSet =>
  findChoice(UI_FONTS, LEGACY_UI_FONTS[id] ?? id).faces;

/** The money faces for a stored id — the default set for anything unknown. */
export const monoFontSet = (id: string): MonoFontSet =>
  findChoice(AMOUNT_FONTS, id).faces;
