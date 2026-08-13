import { Easing } from "react-native-reanimated";

/**
 * Motion tokens. Every animated value in the app picks a duration and an
 * easing from here — never a literal — so timing stays consistent and can be
 * tuned in one place.
 */

/** Durations in milliseconds, matched to the weight of the change. */
export const durations = {
  /** Press feedback, checkbox, chip selection. */
  instant: 90,
  /** Colour and opacity changes on a control the finger is on. */
  fast: 140,
  /** The default: rows appearing, cards expanding, tab underline. */
  base: 220,
  /** Sheets, modals, screen-level reveals. */
  slow: 320,
  /** Long, ambient movement — chart draw-in, shimmer sweep. */
  ambient: 620,
} as const;

export type DurationKey = keyof typeof durations;

/**
 * Easings. iOS motion is decelerate-heavy: things arrive quickly and settle
 * softly, and almost nothing uses a linear curve.
 */
export const easings = {
  /** Entrances — fast out of the gate, gentle landing. */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  /** Exits — leaves without a lingering tail. */
  in: Easing.bezier(0.7, 0, 0.84, 0),
  /** Movement that starts and ends on screen. */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** Standard iOS-feeling ease for most transitions. */
  standard: Easing.bezier(0.25, 0.1, 0.25, 1),
  /** Only for continuous loops (shimmer, spinner). */
  linear: Easing.linear,
} as const;

export type EasingKey = keyof typeof easings;

/**
 * Spring presets for gesture-driven motion, where a duration would feel wrong.
 * `damping` high enough that nothing visibly oscillates.
 */
export const springs = {
  /** Sheets and drawers following a drag. */
  sheet: { damping: 30, stiffness: 260, mass: 1 },
  /** Small controls: toggles, chips, the FAB. */
  control: { damping: 22, stiffness: 340, mass: 0.7 },
  /** Sluggish, weighty movement for large surfaces. */
  soft: { damping: 34, stiffness: 160, mass: 1.2 },
} as const;

/** Ready-made timing configs, so callers rarely compose their own. */
export const timings = {
  press: { duration: durations.instant, easing: easings.standard },
  enter: { duration: durations.base, easing: easings.out },
  exit: { duration: durations.fast, easing: easings.in },
  sheet: { duration: durations.slow, easing: easings.out },
  chart: { duration: durations.ambient, easing: easings.out },
} as const;

/** How far an element travels while fading in. Paired with `timings.enter`. */
export const motionDistance = {
  sm: 8,
  md: 16,
  lg: 28,
} as const;

/** Staggered list entrances: nth item waits `n * step`, capped so long lists stay snappy. */
export const stagger = {
  step: 28,
  maxItems: 8,
} as const;

export const staggerDelay = (index: number): number =>
  Math.min(index, stagger.maxItems) * stagger.step;

export const motion = {
  durations,
  easings,
  springs,
  timings,
  distance: motionDistance,
  stagger,
  staggerDelay,
} as const;

export type Motion = typeof motion;
export type Durations = typeof durations;

/**
 * The animation preference. `full` is the tuned motion above, `reduced` halves
 * every duration, `off` collapses everything to a 1 ms cut — zero would make
 * some reanimated callbacks fire before mount, 1 ms is indistinguishable.
 */
export type MotionLevel = "full" | "reduced" | "off";

/** Persisted `animationLevel` indices, in the catalogue's order. */
export const MOTION_LEVELS: readonly MotionLevel[] = ["full", "reduced", "off"];

/** A spring so stiff it lands within a frame — the `off` stand-in. */
const instantSpring = { damping: 60, stiffness: 3000, mass: 0.3 } as const;

/** The duration and motion token sets for a stored animation level. */
export function buildMotion(level: MotionLevel): {
  durations: Durations;
  motion: Motion;
} {
  if (level === "full") return { durations, motion };

  const scale = (ms: number): number => (level === "off" ? 1 : Math.round(ms / 2));

  const scaledDurations = {
    instant: scale(durations.instant),
    fast: scale(durations.fast),
    base: scale(durations.base),
    slow: scale(durations.slow),
    ambient: scale(durations.ambient),
  } as Durations;

  const scaledTimings = {
    press: { duration: scaledDurations.instant, easing: easings.standard },
    enter: { duration: scaledDurations.base, easing: easings.out },
    exit: { duration: scaledDurations.fast, easing: easings.in },
    sheet: { duration: scaledDurations.slow, easing: easings.out },
    chart: { duration: scaledDurations.ambient, easing: easings.out },
  } as Motion["timings"];

  const scaledSprings = (
    level === "off"
      ? { sheet: instantSpring, control: instantSpring, soft: instantSpring }
      : springs
  ) as Motion["springs"];

  const scaledStaggerDelay = (index: number): number =>
    level === "off" ? 0 : Math.round(staggerDelay(index) / 2);

  return {
    durations: scaledDurations,
    motion: {
      durations: scaledDurations,
      easings,
      springs: scaledSprings,
      timings: scaledTimings,
      distance: motionDistance,
      stagger,
      staggerDelay: scaledStaggerDelay,
    } as Motion,
  };
}
