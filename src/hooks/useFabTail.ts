import { useTheme } from "@/theme";

/**
 * The scroll tail a tab screen needs so its last row clears the floating add
 * button.
 *
 * The button is drawn beside the navigator, not inside the screen, so it hangs
 * over whatever the tab is showing: a list that runs out in `giant` alone ends
 * with its last row behind it, unreachable however far it is scrolled. The
 * button occupies one gutter off the bottom of the safe area plus its own edge,
 * and the list still has to run out below that — so the tail is that block plus
 * the usual `giant`.
 *
 * The safe-area inset the button is lifted off, and the tab bar above it, are
 * already paid by `Screen`'s bottom edge, so they are deliberately not counted
 * here a second time.
 */
export function useFabTail(): number {
  const theme = useTheme();

  return theme.layout.fabSize + theme.layout.screenPadding + theme.spacing.giant;
}
