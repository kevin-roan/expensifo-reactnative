/**
 * The colour maths the theme needs and nothing more.
 *
 * A colour skin is derived from a single seed hue rather than hand-written as
 * two dozen hex values per scheme, so adding a colour is one line in the skin
 * catalogue and every token stays in the same relation to the accent. No
 * package is involved — these are the four operations `colors.ts` uses.
 */

type Rgb = [number, number, number];

const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value;

const toByte = (value: number): string =>
  clamp(Math.round(value), 0, 255)
    .toString(16)
    .padStart(2, "0");

export function parseHex(value: string): Rgb {
  const hex = value.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((character) => character + character)
          .join("")
      : hex;
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

export const toHex = ([r, g, b]: Rgb): string => `#${toByte(r)}${toByte(g)}${toByte(b)}`;

/** `amount` is how much of `b` lands in the result: 0 is `a`, 1 is `b`. */
export function mix(a: string, b: string, amount: number): string {
  const ratio = clamp(amount, 0, 1);
  const from = parseHex(a);
  const to = parseHex(b);
  return toHex([
    from[0] + (to[0] - from[0]) * ratio,
    from[1] + (to[1] - from[1]) * ratio,
    from[2] + (to[2] - from[2]) * ratio,
  ]);
}

/** Hue in degrees, saturation and lightness in percent. */
export function hsl(hue: number, saturation: number, lightness: number): string {
  const s = clamp(saturation, 0, 100) / 100;
  const l = clamp(lightness, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const sector = (((hue % 360) + 360) % 360) / 60;
  const second = chroma * (1 - Math.abs((sector % 2) - 1));
  const [r, g, b]: Rgb =
    sector < 1
      ? [chroma, second, 0]
      : sector < 2
        ? [second, chroma, 0]
        : sector < 3
          ? [0, chroma, second]
          : sector < 4
            ? [0, second, chroma]
            : sector < 5
              ? [second, 0, chroma]
              : [chroma, 0, second];
  const offset = l - chroma / 2;
  return toHex([(r + offset) * 255, (g + offset) * 255, (b + offset) * 255]);
}

/** WCAG relative luminance, for deciding what can be read on a fill. */
export function luminance(color: string): number {
  const channels = parseHex(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Whichever of the two candidates reads better on `background`. An accent is a
 * hue the user picked, so the label on top of it cannot be a fixed colour:
 * white on amber is unreadable, black on indigo is worse.
 */
export function readableOn(background: string, light: string, dark: string): string {
  return contrast(background, dark) >= contrast(background, light) ? dark : light;
}
