import type { Theme } from "@/theme";

/**
 * The persisted keypad appearance indices, resolved against the palette.
 *
 * The reference stores a colour INDEX per surface. Our palette carries no hue,
 * so each index lands on a shade instead; "Default" follows the active theme
 * and "Auto" picks whichever text shade actually contrasts the button.
 */
export type KeypadAppearance = {
  background: string;
  button: string;
  text: string;
  /** Key heights track the scale preference: 0 small, 1 medium, 2 large. */
  keyHeight: number;
};

/** Relative luminance of a `#rrggbb` shade, used only for the "Auto" text. */
function luminance(hex: string): number {
  const value = hex.replace("#", "");
  if (value.length !== 6) return 0;
  const channel = (offset: number) => parseInt(value.slice(offset, offset + 2), 16) / 255;
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

function backgroundOf(theme: Theme, index: number): string {
  switch (index) {
    case 1:
      return theme.palette.black;
    case 2:
      return theme.palette.white;
    case 3:
      return theme.palette.grey500;
    case 4:
      return theme.palette.grey100;
    case 5:
      return theme.colors.background;
    default:
      return theme.colors.surfaceSunken;
  }
}

function buttonOf(theme: Theme, index: number): string {
  switch (index) {
    case 1:
      return theme.palette.black;
    case 2:
      return theme.palette.white;
    case 3:
      return theme.palette.grey200;
    case 4:
      return theme.palette.grey700;
    default:
      return theme.colors.surface;
  }
}

function textOf(theme: Theme, index: number, button: string): string {
  if (index === 1) return theme.palette.white;
  if (index === 2) return theme.palette.black;
  // Auto: whichever of the two extremes stands out against the button shade.
  return luminance(button) > 0.5 ? theme.palette.black : theme.palette.white;
}

/** Key heights are composed from layout steps, never from raw pixels. */
function keyHeightOf(theme: Theme, scale: number): number {
  if (scale === 0) return theme.layout.iconTile;
  if (scale === 2) return theme.layout.rowMinHeight + theme.spacing.md;
  return theme.layout.rowMinHeight;
}

export function resolveKeypadAppearance(
  theme: Theme,
  indices: {
    backgroundIndex: number;
    buttonIndex: number;
    textIndex: number;
    scale: number;
  },
): KeypadAppearance {
  const button = buttonOf(theme, indices.buttonIndex);
  return {
    background: backgroundOf(theme, indices.backgroundIndex),
    button,
    text: textOf(theme, indices.textIndex, button),
    keyHeight: keyHeightOf(theme, indices.scale),
  };
}
