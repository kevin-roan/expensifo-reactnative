import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme";

/**
 * The scroll tail a screen needs so its last row clears the floating add
 * button.
 *
 * The button is positioned against the bottom of the *display*, not the bottom
 * of the content — a scrolling screen runs full-bleed underneath it — so a
 * fixed `giant` tail leaves the last row sitting behind it, unreachable however
 * far the list is scrolled. This adds up exactly what the button occupies: the
 * safe-area inset it is lifted off, whatever else lifts it, its own edge, and
 * one gutter of air above it.
 *
 * Use it only where the screen owns the bottom inset. A tab screen is already
 * given a content inset for the tab bar by the navigator, so counting
 * `insets.bottom` there would pay for the same space twice.
 *
 * @param below Extra lift the button is given beyond the safe area.
 */
export function useFabTail(below = 0): number {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    insets.bottom + below + theme.layout.screenPadding + theme.layout.fabSize + theme.layout.screenPadding
  );
}
