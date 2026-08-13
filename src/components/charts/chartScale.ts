/**
 * Pure chart geometry helpers. No React, no theme, no data access — only
 * value -> pixel mapping and monochrome ramp math used by the chart renderers.
 */

export type ChartPoint = { x: number; y: number };

export type ValueScale = { min: number; max: number };

const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

/** Rounds a raw magnitude up to a readable axis bound. */
export function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalised = value / magnitude;
  const step = NICE_STEPS.find((candidate) => normalised <= candidate) ?? 10;
  return step * magnitude;
}

/**
 * The scale covering every value, with zero always inside it.
 *
 * Both ends are rounded out independently, so a series that dips below zero —
 * a cumulative balance, a net month — keeps a truthful baseline instead of
 * being flattened onto the bottom of the plot. Zero is never squeezed out:
 * an all-negative series still gets `max: 0`, an all-positive one `min: 0`.
 */
export function valueScale(values: number[]): ValueScale {
  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) return { min: 0, max: 1 };

  const rawMax = Math.max(...finite);
  const rawMin = Math.min(...finite);
  const max = rawMax > 0 ? niceMax(rawMax) : 0;
  const min = rawMin < 0 ? -niceMax(-rawMin) : 0;
  // Every value was zero: a flat scale would divide by nothing downstream.
  return min === 0 && max === 0 ? { min: 0, max: 1 } : { min, max };
}

/** Maps a value to a y pixel inside a plot of `plotHeight` (0 = top). */
export function toPixelY(value: number, scale: ValueScale, plotHeight: number): number {
  const span = scale.max - scale.min || 1;
  const ratio = (value - scale.min) / span;
  return plotHeight - ratio * plotHeight;
}

/** Width of one categorical band. */
export function bandWidth(count: number, width: number): number {
  return count > 0 ? width / count : width;
}

/** Centre x of the band at `index`. */
export function bandCenter(index: number, count: number, width: number): number {
  return bandWidth(count, width) * (index + 0.5);
}

/** Evenly spaced y pixels for `count` grid lines across the plot. */
export function gridLines(count: number, plotHeight: number): number[] {
  if (count <= 1) return [plotHeight];
  return Array.from({ length: count }, (_, index) => (plotHeight / (count - 1)) * index);
}

/** Spreads values across the full width, one point per value. */
export function toPoints(
  values: number[],
  width: number,
  plotHeight: number,
  scale: ValueScale,
): ChartPoint[] {
  const count = values.length;
  if (count === 0) return [];
  if (count === 1) {
    return [{ x: width / 2, y: toPixelY(values[0] as number, scale, plotHeight) }];
  }
  const step = width / (count - 1);
  return values.map((value, index) => ({
    x: step * index,
    y: toPixelY(value, scale, plotHeight),
  }));
}

/** Straight polyline path. */
export function linePath(points: ChartPoint[]): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points as [ChartPoint, ...ChartPoint[]];
  return rest.reduce(
    (path, point) => `${path} L ${round(point.x)} ${round(point.y)}`,
    `M ${round(first.x)} ${round(first.y)}`,
  );
}

/** Smooth path using horizontal-tangent cubic segments (no overshoot in x). */
export function smoothPath(points: ChartPoint[]): string {
  if (points.length < 3) return linePath(points);
  const [first] = points as [ChartPoint, ...ChartPoint[]];
  let path = `M ${round(first.x)} ${round(first.y)}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index] as ChartPoint;
    const next = points[index + 1] as ChartPoint;
    const midX = round((current.x + next.x) / 2);
    path += ` C ${midX} ${round(current.y)} ${midX} ${round(next.y)} ${round(next.x)} ${round(
      next.y,
    )}`;
  }
  return path;
}

/**
 * Line and closed-area paths for a series overlaid on categorical bands — the
 * combo chart's cumulative line. One point per band, centred on it, so the
 * line shares the x scale with the bars underneath.
 */
export function bandLinePaths(
  values: number[],
  width: number,
  plotHeight: number,
  scale: ValueScale,
  baselineY: number,
): { line: string; area: string } {
  const points = values.map((value, index) => ({
    x: bandCenter(index, values.length, width),
    y: toPixelY(value, scale, plotHeight),
  }));
  if (points.length === 0) return { line: "", area: "" };
  const line = linePath(points);
  const first = points[0] as ChartPoint;
  const last = points[points.length - 1] as ChartPoint;
  const area = `${line} L ${round(last.x)} ${round(baselineY)} L ${round(first.x)} ${round(
    baselineY,
  )} Z`;
  return { line, area };
}

export type AxisTick = { value: number; label: string };

/**
 * Descending ticks from the scale maximum down to its minimum.
 *
 * The value travels with the label because the label alone is not an identity:
 * a narrow scale rounds several distinct ticks to the same text, and keying a
 * list on that text collapses rows that must stay separate.
 */
export function axisLabels(scale: ValueScale, count = 5): AxisTick[] {
  const steps = Math.max(2, count);
  const span = scale.max - scale.min;
  return Array.from({ length: steps }, (_, index) => {
    const value = scale.max - (span / (steps - 1)) * index;
    return { value, label: formatCompact(value) };
  });
}

/**
 * Compact numeric label — `1.2k`, `860`, `-40`. Values under ten keep one
 * decimal: rounding them to whole numbers is what turns a tick column into a
 * run of repeated zeroes.
 */
export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) {
    const thousands = value / 1000;
    const text = Number.isInteger(thousands) ? `${thousands}` : thousands.toFixed(1);
    return `${text}k`;
  }
  if (abs > 0 && abs < 10) return trimZero(value.toFixed(1));
  return `${Math.round(value)}`;
}

/** `1.0` reads as noise on an axis; `1.5` does not. */
function trimZero(text: string): string {
  return text.endsWith(".0") ? text.slice(0, -2) : text;
}

/**
 * Walks `steps` colours from `from` toward `to` — the grey ramp under a
 * monochrome skin, the accent's ramp under a colour one. Both inputs must be
 * `#rrggbb`, which is what `seriesFrom` / `seriesTo` always are.
 */
export function colorRamp(from: string, to: string, steps: number): string[] {
  if (steps <= 0) return [];
  if (steps === 1) return [from];
  const start = parseHex(from);
  const end = parseHex(to);
  return Array.from({ length: steps }, (_, index) => {
    const ratio = index / (steps - 1);
    const channels = start.map((channel, position) =>
      Math.round(channel + ((end[position] as number) - channel) * ratio),
    );
    return `#${channels.map(toHexByte).join("")}`;
  });
}

function parseHex(value: string): number[] {
  const hex = value.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((character) => character + character)
          .join("")
      : hex;
  return [0, 2, 4].map((offset) => Number.parseInt(full.slice(offset, offset + 2), 16) || 0);
}

function toHexByte(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(16).padStart(2, "0");
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
