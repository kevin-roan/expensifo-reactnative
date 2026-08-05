import { useState } from "react";

/**
 * Re-seeding local draft state from props, without an effect.
 *
 * Both hooks apply React's "adjust state during render" pattern: they compare
 * the value against the one the previous render saw and, on a change, run the
 * seed immediately. React discards the in-progress render and re-runs it with
 * the new state before anything is committed, so no extra frame is painted —
 * which is exactly what a `setState` inside an effect could not promise.
 */

/** Runs `seed` during render whenever `visible` turns from false to true. */
export function useSeedOnOpen(visible: boolean, seed: () => void): void {
  const [wasVisible, setWasVisible] = useState(visible);
  if (wasVisible !== visible) {
    setWasVisible(visible);
    if (visible) seed();
  }
}

/** Runs `seed` during render whenever `value` differs from the last render's. */
export function useSeedOnChange<T>(value: T, seed: (value: T) => void): void {
  const [previous, setPrevious] = useState(value);
  if (previous !== value) {
    setPrevious(value);
    seed(value);
  }
}
