import { Platform } from "react-native";

/** 4pt base scale. Never hardcode a pixel gap in a screen — pick a step. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 56,
} as const;

export type SpacingKey = keyof typeof spacing;

export const radius = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 32,
  pill: 999,
} as const;

/**
 * iOS draws a continuous (squircle) corner; Android has no such curve and
 * ignores the property. Every rounded box in the app carries this, so a corner
 * is one shape system-wide rather than a per-component choice. Pills are
 * exempt — a full semicircle is already continuous.
 */
export const borderCurve: "continuous" | "circular" =
  Platform.OS === "ios" ? "continuous" : "circular";

export const layout = {
  /** Horizontal gutter for every screen. */
  screenPadding: spacing.xl,
  /** Vertical rhythm between major sections. */
  sectionGap: spacing.xxl,
  /** Gap between sibling rows/cards inside a list. */
  itemGap: spacing.md,
  /**
   * A stacked text pair *inside* one row — a title over its caption, a field
   * label over its value. Deliberately tighter than `sm`: those two lines are
   * one object, and 8pt between an 18pt and a 22pt line box reads as two.
   * `sm` stays the gap between a label and the *control* it names.
   */
  labelGap: spacing.xxs,
  cardPadding: spacing.lg,
  headerHeight: 56,
  /**
   * The iOS native stack header's own bar, below the status bar. UIKit fixes it
   * at 44 for an inline title; `ScreenHeader` reserves exactly this much when it
   * hands the header over to the native stack, which floats transparently over
   * the screen and so takes no space of its own.
   */
  nativeHeaderHeight: 44,
  /**
   * The native tab bar's own height, above the bottom safe-area inset. UIKit
   * fixes its bar at 49; Material 3's navigation bar is 80 with a label. Only
   * anything drawn beside the navigator — the floating add button — needs it;
   * a screen inside the navigator is given it as an inset already.
   */
  tabBarHeight: Platform.OS === "ios" ? 49 : 80,
  fabSize: 60,
  rowMinHeight: 56,
  /** Default (md) tile edge — kept as an alias of `tile.md`. */
  iconTile: 44,
  /** Square tile edges: avatars, icon tiles, grid cells. */
  tile: { sm: 36, md: 44, lg: 56, xl: 64 },
  /** Icon-button edges. */
  iconButton: { sm: 34, md: 42, lg: 52 },
  /**
   * Where an inset divider starts: the leading tile's edge plus the row's gap,
   * so the rule begins exactly where the label does. Pick the step that matches
   * the row's leading element — `sm` for a 36pt `IconTile`, `md` for a 44pt one.
   */
  dividerInset: { sm: 36 + spacing.md, md: 44 + spacing.md },
  /** Progress track thickness — off the 4pt scale, so it gets its own token. */
  progressTrackHeight: 6,
  /** Button heights — pill, per DESIGN.md. */
  buttonHeight: { sm: 40, md: 50, lg: 58 },
  /** Text field / search bar height. */
  fieldHeight: 52,
  /** Multi-line input minimum height. */
  noteMinHeight: 72,
  /** Chart canvas geometry, so no renderer invents its own pixel default. */
  chart: {
    donutSize: 180,
    donutThickness: 22,
    barHeight: 200,
    lineHeight: 220,
    /**
     * The y-axis gutter, on the LEFT of every chart. Wide enough for the
     * longest compact tick with a sign — `-12.5k` — set in the fixed-pitch
     * mono face. Anything that overlays a plot offsets by exactly this, so it
     * lives here rather than being read off a tile size that means something
     * else.
     */
    axisGutter: 56,
  },
  /** Hairline-ish border used where `StyleSheet.hairlineWidth` reads too thin. */
  borderWidth: 1,
  hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
} as const;

export const iconSize = {
  xs: 14,
  sm: 18,
  md: 22,
  lg: 26,
  xl: 32,
} as const;

export const iconWeight = {
  regular: "regular",
  bold: "bold",
  fill: "fill",
  duotone: "duotone",
} as const;

export const opacity = {
  pressed: 0.6,
  disabled: 0.4,
  muted: 0.7,
} as const;

/** iOS gets real blur; Android gets flat, stable surfaces. */
export const blur = {
  enabled: Platform.OS === "ios",
  light: 24,
  medium: 40,
  heavy: 70,
} as const;

export const elevation = {
  none: Platform.select({
    ios: { shadowColor: "transparent" },
    default: { elevation: 0 },
  }),
  low: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
    },
    default: { elevation: 2 },
  }),
  medium: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOpacity: 0.1,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
    },
    default: { elevation: 4 },
  }),
  high: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOpacity: 0.16,
      shadowRadius: 28,
      shadowOffset: { width: 0, height: 14 },
    },
    default: { elevation: 8 },
  }),
} as const;
