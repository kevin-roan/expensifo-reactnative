import { useWindowDimensions } from "react-native";

import { useTheme } from "@/theme";

export type IconGridMetrics = {
  columns: number;
  /** One gap, used on both axes, so the grid reads as a single lattice. */
  gap: number;
  cellWidth: number;
  cellHeight: number;
};

/**
 * Cell geometry shared by every icon grid in the app — the category picker, the
 * wallet glyph picker and the add-record category grid.
 *
 * Widths are derived from the window minus the screen gutter and the gaps
 * between columns, so all cells measure the same and a part-filled last row
 * lines its cells up with the columns above instead of stretching to fill.
 * Heights are fixed too: a cell never grows because its content wraps.
 */
export function useIconGridMetrics(
  columns: number,
  tile: "sm" | "md" | "lg" = "sm",
  /** Lines of label under the tile; the height they need is reserved always. */
  labelLines = 0,
): IconGridMetrics {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  const gap = theme.layout.itemGap;
  const tileSize = theme.layout.tile[tile];
  const available = width - theme.layout.screenPadding * 2 - gap * (columns - 1);

  // A grid label is set in `caption` and sits `sm` under its tile; the height
  // for every line it is allowed is reserved whether it uses them or not, so a
  // name that wraps cannot make its row taller than the one above.
  const labelHeight =
    labelLines > 0
      ? theme.spacing.sm + labelLines * (theme.typography.caption.lineHeight ?? 0)
      : 0;

  return {
    columns,
    gap,
    cellWidth: Math.max(Math.floor(available / columns), tileSize),
    // Never below the 44pt touch target, whatever the tile inside measures.
    cellHeight: Math.max(tileSize, theme.layout.tile.md) + labelHeight,
  };
}
